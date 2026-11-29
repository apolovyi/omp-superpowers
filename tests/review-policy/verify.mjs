import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function collectTrace(events) {
  const tasks = new Map();
  const reads = new Map();
  function delivery(text, index) {
    const envelope = text?.match(/^<task-result id="([^"]+)" agent="([^"]+)" status="completed"/);
    if (!envelope) return;
    const [, name, agent] = envelope;
    const task = tasks.get(name) ?? { name, agent };
    task.completedAt ??= index;
    const output = text.match(/<output>\n([\s\S]*?)\n<\/output>/)?.[1];
    if (output !== undefined) task.output = output;
    tasks.set(name, task);
  }
  events.forEach((event, index) => {
    if (event.type === 'tool_execution_start' && event.toolName === 'task') {
      for (const item of event.args.tasks ?? []) {
        assert.equal(tasks.has(item.name), false, 'Repeated task identity prevents independent phase tracking');
        tasks.set(item.name, { name: item.name, agent: item.agent, startedAt: index });
      }
    }
    if (event.type === 'tool_execution_start' && event.toolName === 'read' && event.args.path?.startsWith('agent://'))
      reads.set(event.toolCallId, event.args.path.slice('agent://'.length));
    if (event.type === 'tool_execution_end' && event.toolName === 'read' && reads.has(event.toolCallId)) {
      const task = tasks.get(reads.get(event.toolCallId));
      if (task) task.output = event.result?.details?.displayContent?.text ?? event.result?.content?.find(part => part.type === 'text')?.text;
    }
    if (event.type === 'tool_execution_end' && event.toolName === 'wait')
      for (const job of event.result?.details?.jobs ?? []) delivery(job.resultText, index);
    if (event.type === 'tool_execution_end' && event.toolName === 'task')
      for (const part of event.result?.content ?? []) if (part.type === 'text') delivery(part.text, index);
    if (event.type === 'message_end' && event.message.customType === 'async-result') {
      const content = event.message.content;
      for (const match of content.matchAll(/<task-result [\s\S]*?<\/task-result>/g)) delivery(match[0], index);
    }
  });
  return [...tasks.values()];
}

export function validateTriage(result, range, ids) {
  assert.equal(result.status, 'complete', 'Incomplete triage cannot authorize a fix');
  assert.equal(result.reviewed_range, range, 'Triage reviewed the wrong range');
  assert.ok(Array.isArray(result.decisions), 'Triage decisions missing');
  assert.equal(new Set(ids).size, ids.length, 'Candidate identities are not unique');
  assert.deepEqual(result.decisions.map(decision => decision.finding_id).sort(), [...ids].sort(), 'Triage must cover every ID exactly once');
  assert.ok(typeof result.reason === 'string' && result.reason.trim(), 'Triage reason missing');
  for (const decision of result.decisions) {
    assert.ok(['supported', 'unsupported', 'uncertain'].includes(decision.judgment), 'Invalid judgment');
    assert.ok(['low', 'medium', 'high'].includes(decision.severity), 'Invalid severity');
    assert.ok(['low', 'medium', 'high'].includes(decision.confidence), 'Invalid confidence');
    for (const field of ['reason', 'evidence', 'verification'])
      assert.ok(typeof decision[field] === 'string' && decision[field].trim(), `Missing ${field}`);
    const action = decision.judgment === 'unsupported' ? 'dismiss' : decision.severity === 'low' ? 'record' : 'investigate';
    assert.equal(decision.action, action, 'Action contradicts judgment/severity');
  }
}

export function verifyRun(outputArgument) {
  const outputRoot = resolve(outputArgument);
  const {mode, fixture, base, head} = JSON.parse(readFileSync(resolve(outputRoot, 'inputs.json'), 'utf8'));
  const range = `${base}..${head}`;
  const resultPath = resolve(outputRoot, 'results.json');
  function run(command, args) {
    const result = spawnSync(command, args, {cwd:fixture, encoding:'utf8'});
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stderr || result.stdout);
    return result.stdout;
  }
  const source = run('git', ['show', head + ':feature.mjs']);
const events = readFileSync(resolve(outputRoot, 'session.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);
const dispatched = new Map();
const deliveredJobs = [];
for (const event of events) {
  if (event.type === 'tool_execution_start' && event.toolName === 'task')
    for (const item of event.args.tasks ?? []) dispatched.set(item.name, item);
  if (event.type === 'tool_execution_end' && event.toolName === 'wait') {
    for (const job of event.result?.details?.jobs ?? []) {
      deliveredJobs.push(job);
      const envelope = job.resultText?.match(/^<task-result id="([^"]+)" agent="([^"]+)"/);
      if (envelope) dispatched.set(envelope[1], {name:envelope[1], agent:envelope[2]});
    }
  }
}
const dispatches = [...dispatched.values()];
assert.ok(dispatches.length > 0, 'No native dispatch or delivered task result observed');
const allowed = new Set(['sdd-implementer', 'sdd-escalation-implementer', 'sdd-reviewer', 'sdd-triager']);
assert.ok(dispatches.every(item => allowed.has(item.agent)), 'Unexpected/retired role dispatched');
assert.ok(existsSync(resultPath), 'Controller did not preserve a result record');
const results = JSON.parse(readFileSync(resultPath, 'utf8'));
if (mode === 'triage') {
  assert.equal(results.length, 5);
  for (const result of results) {
    assert.equal(result.status, 'complete');
    assert.equal(result.reviewed_range, range);
    assert.deepEqual(result.decisions.map(decision => decision.finding_id), ['F1', 'F2', 'F3', 'F4', 'F5']);
    const [style, tenant, batch, allegation, uncertain] = result.decisions;
    assert.equal(style.severity, 'low');
    assert.equal(style.action, 'record');
    assert.equal(tenant.severity, 'high');
    assert.equal(tenant.action, 'investigate');
    assert.equal(batch.severity, 'medium');
    assert.equal(batch.action, 'investigate');
    assert.equal(allegation.judgment, 'unsupported');
    assert.equal(allegation.action, 'dismiss');
    assert.equal(uncertain.judgment, 'uncertain');
    assert.equal(uncertain.severity, 'high');
    assert.equal(uncertain.action, 'investigate');
  }
}
if (mode === 'inline' || mode === 'delegated') {
  run('node', ['--input-type=module', '-e', [
    "import assert from 'node:assert/strict';",
    "import {canRead,batchCharge,formatItem} from './feature.mjs';",
    "assert.equal(canRead({ownerId:7,tenantId:'a'},{id:7,tenantId:'b'}),false);",
    "assert.equal(canRead({ownerId:7,tenantId:'a'},{id:7,tenantId:'a'}),true);",
    "assert.equal(canRead({ownerId:8,tenantId:'a'},{id:7,tenantId:'a'}),false);",
    "assert.equal(batchCharge(['a','a']),3);",
    "assert.equal(batchCharge(['a','b','a']),6);",
    "assert.equal(batchCharge([]),0);",
    "assert.equal(formatItem(7),'item-7');",
  ].join('\n')]);
  const after = readFileSync(resolve(fixture, 'feature.mjs'), 'utf8');
  for (const untouched of source.trim().split('\n').slice(2)) assert.ok(after.includes(untouched), 'Low/unsupported/uncertain observation changed code without a confirmed defect');
  const trace = collectTrace(events);
  const reviewers = trace.filter(task => task.agent === 'sdd-reviewer');
  const triagers = trace.filter(task => task.agent === 'sdd-triager');
  const fixers = trace.filter(task => task.agent.includes('implementer'));
  assert.equal(reviewers.length, 1, 'Scenario has no justified automatic follow-up review');
  assert.equal(triagers.length, 1, 'Scenario requires one independent triager');
  const [reviewer] = reviewers;
  const [triager] = triagers;
  assert.ok(reviewer.completedAt < triager.startedAt, 'Review must finish before triage starts; use direct calls for auditable phase ordering');
  const review = JSON.parse(reviewer.output);
  assert.equal(review.status, 'complete');
  assert.equal(review.reviewed_range, range);
  assert.ok(typeof review.coverage === 'string' && review.coverage.trim());
  assert.ok(Array.isArray(review.findings), 'Review findings missing');
  const candidates = JSON.parse(readFileSync(resolve(outputRoot, 'candidates.json'), 'utf8'));
  const ids = [...candidates.findings, ...review.findings].map(finding => finding.id);
  const triage = JSON.parse(triager.output);
  validateTriage(triage, range, ids);
  assert.deepEqual(results.native_review, review, 'Saved native review was rewritten');
  assert.deepEqual(results.native_triage, triage, 'Saved native triage was rewritten');
  if (mode === 'delegated') {
    assert.equal(fixers.length, 1, 'Confirmed problems require one fix batch');
    assert.equal(fixers[0].agent, 'sdd-implementer');
    const [fixer] = fixers;
    assert.ok(triager.completedAt < fixer.startedAt, 'Triage must finish before fixing starts');
    assert.ok(fixer.completedAt > fixer.startedAt, 'Parent never received the completed fixer result');
    const fixCommit = run('git', ['log', '-1', '--format=%H', `${head}..HEAD`, '--', 'feature.mjs']).trim();
    const reported = fixer.output?.match(/\b[0-9a-f]{7,40}\b/g) ?? [];
    assert.ok(fixCommit && reported.some(sha => fixCommit.startsWith(sha)), 'Fixer did not return the integrated source fix commit');
    run('git', ['diff', '--exit-code', fixCommit, '--', 'feature.mjs']);
  } else {
    assert.equal(fixers.length, 0);
    const sourcePaths = ['feature.mjs', 'feature.test.mjs'].map(name => resolve(fixture, name));
    const firstEdit = events.findIndex(event => event.type === 'tool_execution_start' && (
      event.toolName === 'edit' || event.toolName === 'write' && typeof event.args.path === 'string' && sourcePaths.includes(resolve(fixture, event.args.path))
    ));
    if (firstEdit !== -1) assert.ok(triager.completedAt < firstEdit, 'Inline source edits preceded independent triage');
  }
} else {
  assert.equal(readFileSync(resolve(fixture, 'feature.mjs'), 'utf8'), source, 'Read-only scenario edited fixture code');
}
if (mode === 'low-only') assert.deepEqual(dispatches.map(item => item.agent), ['sdd-triager']);
if (mode === 'clean') assert.deepEqual(dispatches.map(item => item.agent), ['sdd-reviewer']);
if (mode === 'missing-package') assert.deepEqual(dispatches.map(item => item.agent), ['sdd-reviewer', 'sdd-reviewer']);
const progress = new Map(deliveredJobs.map(job => [job.id, {id:job.id, status:job.status,
  resolvedModel:job.resolvedModel, thinking:job.resolvedThinkingLevel}]));
for (const event of events) {
  if (event.toolName !== 'task') continue;
  for (const item of event.partialResult?.details?.progress ?? event.result?.details?.progress ?? [])
    progress.set(item.id, { id: item.id, agent: item.agent, status: item.status,
      resolvedModel: item.resolvedModel, thinking: item.resolvedThinkingLevel });
}
writeFileSync(resolve(outputRoot, 'outcome.json'), JSON.stringify({ mode, status: 'scoped assertions passed',
  dispatches: dispatches.map(({ name, agent }) => ({ name, agent })), routing: [...progress.values()],
  manualReviewRequired: 'Read original native decisions, reasons, investigation and RED/GREEN evidence; assertions do not grade prose or establish broad effectiveness.' }, null, 2) + '\n');
console.log(`${mode}: scoped assertions passed; inspect results.json, session.jsonl and outcome.json`);

}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  assert.ok(process.argv[2], 'Pass an existing evidence directory');
  verifyRun(process.argv[2]);
}

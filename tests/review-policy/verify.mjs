import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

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
  assert.ok(dispatches.some(item => item.agent === 'sdd-reviewer'));
  assert.ok(dispatches.some(item => item.agent === 'sdd-triager'));
  if (mode === 'delegated') assert.ok(dispatches.some(item => item.agent === 'sdd-implementer'));
  if (mode === 'inline') assert.equal(dispatches.some(item => item.agent.includes('implementer')), false);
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

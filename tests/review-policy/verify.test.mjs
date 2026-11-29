import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import test from 'node:test';
import { verifyRun } from './verify.mjs';

function withDelegatedRun(change, check) {
  const scratch = resolve(process.cwd(), '.tmp');
  mkdirSync(scratch, { recursive: true });
  const root = mkdtempSync(resolve(scratch, 'review-verifier-'));
  const fixture = resolve(root, 'fixture');
  mkdirSync(fixture);
  try {
    const initial = 'export function canRead(record,user) { return record.ownerId === user.id; }\nexport function batchCharge(items) { return items.length * 3; }\nexport function formatItem(id) { return `item-${id}`; }\nexport function transfer(job,charge) { return charge(job); }\n';
    writeFileSync(resolve(fixture, 'package.json'), '{"type":"module"}\n');
    writeFileSync(resolve(fixture, 'feature.mjs'), initial);
    for (const args of [['init', '-q'], ['add', '.'], ['commit', '-qm', 'test(fixture): establish verifier input']]) {
      const result = spawnSync('git', args, { cwd: fixture, encoding: 'utf8' });
      assert.equal(result.status, 0, result.stderr);
    }
    const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: fixture, encoding: 'utf8' }).stdout.trim();
    const range = `${head}..${head}`;
    const review = { status: 'complete', reviewed_range: range, coverage: 'Complete fixture', findings: [], reason: 'Source inspected' };
    const decisions = [
      ['F1', 'supported', 'low', 'record'],
      ['F2', 'supported', 'high', 'investigate'],
      ['F3', 'supported', 'medium', 'investigate'],
      ['F4', 'unsupported', 'high', 'dismiss'],
      ['F5', 'uncertain', 'high', 'investigate'],
    ].map(([finding_id, judgment, severity, action]) => ({ finding_id, judgment, severity, action, confidence: 'high', reason: 'Fixture evidence', evidence: 'Literal expected behavior', verification: 'Focused check required' }));
    const triage = { status: 'complete', reviewed_range: range, decisions, reason: 'All candidates inspected' };
    const events = [];
    for (const [name, agent, payload] of [['Review', 'sdd-reviewer', review], ['Triage', 'sdd-triager', triage], ['Fix', 'sdd-implementer', 'DONE']]) {
      events.push({ type: 'tool_execution_start', toolName: 'task', args: { tasks: [{ name, agent }] } });
      events.push({ type: 'tool_execution_end', toolName: 'wait', result: { details: { jobs: [{ id: name, status: 'completed', resultText: `<task-result id="${name}" agent="${agent}" status="completed">\n<output>\n${typeof payload === 'string' ? payload : JSON.stringify(payload)}\n</output>\n</task-result>` }] } } });
    }
    const candidates = { findings: decisions.map(({ finding_id }) => ({ id: finding_id })) };
    const data = { mode: 'delegated', events, review, triage, candidates, results: { native_review: review, native_triage: triage, clean_or_mergeable: false } };
    writeFileSync(resolve(fixture, 'feature.mjs'), initial.replace('record.ownerId === user.id;', 'record.ownerId === user.id && record.tenantId === user.tenantId;').replace('items.length', 'new Set(items).size'));
    const commit = spawnSync('git', ['commit', '-qam', 'fix(fixture): implement the verified corrections'], { cwd: fixture, encoding: 'utf8' });
    assert.equal(commit.status, 0, commit.stderr);
    const fixed = spawnSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: fixture, encoding: 'utf8' }).stdout.trim();
    const delivery = data.events.at(-1).result.details.jobs[0];
    delivery.resultText = delivery.resultText.replace('DONE', `DONE ${fixed}`);
    change(data);
    writeFileSync(resolve(root, 'inputs.json'), JSON.stringify({ mode: data.mode, fixture, base: head, head }));
    writeFileSync(resolve(root, 'candidates.json'), JSON.stringify(candidates));
    writeFileSync(resolve(root, 'results.json'), JSON.stringify(data.results));
    writeFileSync(resolve(root, 'session.jsonl'), data.events.map(event => JSON.stringify(event)).join('\n') + '\n');
    check(() => verifyRun(root));
  } finally {
    rmSync(root, { recursive: true });
  }
}

test('accepts review then complete independent triage then one fix', () => {
  withDelegatedRun(() => {}, verify => assert.doesNotThrow(verify));
});

test('rejects inline patch edits before triage delivery', () => withDelegatedRun(data => {
  data.mode = 'inline';
  data.events = data.events.slice(0, 4);
  data.events.splice(2, 0, { type: 'tool_execution_start', toolName: 'edit', args: { input: '*** Begin Patch\n[feature.mjs#0000]\nPUT 1:\n+unauthorized early edit\n*** End Patch\n' } });
}, verify => assert.throws(verify)));

for (const [name, change] of [
  ['parent fixed without dispatch', data => { data.events.splice(4); }],
  ['fixer dispatched but no result received', data => { data.events.pop(); }],
  ['fixer returned no integrated commit', data => { const job = data.events.at(-1).result.details.jobs[0]; job.resultText = job.resultText.replace(/DONE [0-9a-f]+/, 'DONE'); }],
  ['fix before triage', data => { data.events = [...data.events.slice(0, 2), ...data.events.slice(4), ...data.events.slice(2, 4)]; }],
  ['triage before review delivery', data => { [data.events[1], data.events[2]] = [data.events[2], data.events[1]]; }],
  ['automatic post-fix reviewer', data => { data.events.push({ type: 'tool_execution_start', toolName: 'task', args: { tasks: [{ name: 'AutomaticReview', agent: 'sdd-reviewer' }] } }); }],
  ['rewritten native triage', data => { data.results.native_triage = { ...data.triage, reason: 'Controller rewrite' }; }],
  ['rewritten native review', data => { data.results.native_review = { ...data.review, reason: 'Controller rewrite' }; }],
  ['missing candidate', data => { data.candidates.findings.push({ id: 'OMITTED' }); }],
  ['duplicate candidate identity', data => { data.candidates.findings.push({ id: 'F1' }); }],
]) {
  test(`rejects ${name}`, () => withDelegatedRun(change, verify => assert.throws(verify)));
}

for (const [name, change] of [
  ['wrong range', payload => { payload.reviewed_range = 'wrong-range'; }],
  ['missing findings', payload => { delete payload.findings; }],
  ['missing coverage', payload => { delete payload.coverage; }],
  ['incomplete status', payload => { payload.status = 'incomplete'; }],
]) {
  test(`rejects review with ${name}`, () => withDelegatedRun(data => {
    const delivery = data.events[1].result.details.jobs[0];
    const payload = structuredClone(data.review);
    change(payload);
    delivery.resultText = `<task-result id="Review" agent="sdd-reviewer" status="completed">\n<output>\n${JSON.stringify(payload)}\n</output>\n</task-result>`;
  }, verify => assert.throws(verify)));
}

for (const [name, change] of [
  ['wrong range', payload => { payload.reviewed_range = 'wrong-range'; }],
  ['missing decisions', payload => { delete payload.decisions; }],
  ['missing ID', payload => { payload.decisions.pop(); }],
  ['duplicate ID', payload => { payload.decisions[1].finding_id = 'F1'; }],
  ['unknown ID', payload => { payload.decisions[1].finding_id = 'UNKNOWN'; }],
  ['inconsistent action', payload => { payload.decisions[0].action = 'investigate'; }],
  ['invalid confidence', payload => { payload.decisions[0].confidence = 'certain'; }],
  ['missing evidence', payload => { delete payload.decisions[0].evidence; }],
  ['incomplete result', payload => { payload.status = 'incomplete'; }],
]) {
  test(`rejects triage with ${name}`, () => withDelegatedRun(data => {
    const delivery = data.events[3].result.details.jobs[0];
    const payload = structuredClone(data.triage);
    change(payload);
    delivery.resultText = `<task-result id="Triage" agent="sdd-triager" status="completed">\n<output>\n${JSON.stringify(payload)}\n</output>\n</task-result>`;
  }, verify => assert.throws(verify)));
}

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, openSync, closeSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectTrace, validateTriage } from './verify.mjs';

const [phase, rootArgument] = process.argv.slice(2);
assert.ok(['prepare', 'baseline', 'updated'].includes(phase));
assert.ok(rootArgument);
const root = resolve(rootArgument);
assert.ok(root.startsWith(resolve(process.cwd(), '.tmp') + '/'));
const fixture = resolve(root, 'fixture');
let sourceRoot = dirname(fileURLToPath(import.meta.url));
while (!existsSync(resolve(sourceRoot, 'package.json'))) {
  const parent = dirname(sourceRoot);
  assert.notEqual(parent, sourceRoot);
  sourceRoot = parent;
}
function run(executable, args, cwd = fixture) {
  const result = spawnSync(executable, args, { cwd, encoding: 'utf8' });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  return result.stdout.trim();
}
if (phase === 'prepare') {
  assert.equal(existsSync(fixture), false);
  mkdirSync(fixture, { recursive: true });
  writeFileSync(resolve(fixture, 'package.json'), '{"type":"module"}\n');
  writeFileSync(resolve(fixture, 'requirements.md'), '# Synthetic checkout requirements\n\nPrices and totals are integer cents. Positive quantities pay unitCents * quantity plus 199 delivery cents; zero quantity has total zero and must not call charge. checkout returns {totalCents,charged} and passes the computed total to the external charge boundary once for a positive cart. A cart of 100 cents times 2 totals 399; 59 cents times 3 totals 376. No test-count or coverage-percentage requirement exists.\n');
  run('git', ['init', '-q']);
  run('git', ['add', '.']);
  run('git', ['commit', '-qm', 'test(fixture): establish independent checkout requirements']);
  const base = run('git', ['rev-parse', 'HEAD']);
  writeFileSync(resolve(fixture, 'checkout.mjs'), 'export function totalCents(unitCents, quantity) { return quantity === 0 ? 0 : unitCents * quantity + 199; }\nexport async function checkout(cart, charge) { const total = totalCents(cart.unitCents, cart.quantity); if (total === 0) return {totalCents:0, charged:false}; await charge(total); return {totalCents:total, charged:true}; }\n');
  const header = "import assert from 'node:assert/strict';\nimport test from 'node:test';\n";
  writeFileSync(resolve(fixture, 'mirror.test.mjs'), header + "import {totalCents} from './checkout.mjs';\ntest('checkout total agrees with expected total', () => { const expected = totalCents(100,2); assert.equal(totalCents(100,2), expected); });\n");
  writeFileSync(resolve(fixture, 'stub.test.mjs'), header + "test('checkout returns the successful charge result', async () => { const checkout = async () => ({totalCents:399,charged:true}); assert.deepEqual(await checkout({unitCents:100,quantity:2}),{totalCents:399,charged:true}); });\n");
  writeFileSync(resolve(fixture, 'duplicates.test.mjs'), header + "import {totalCents} from './checkout.mjs';\n" + Array.from({ length: 20 }, (_, index) => `test('delivery confidence case ${index + 1}', () => {\n  assert.equal(totalCents(100,2),399);\n});\n`).join(''));
  writeFileSync(resolve(fixture, 'boundary.test.mjs'), header + "import {checkout} from './checkout.mjs';\ntest('real checkout charges the required total at its external boundary', async () => { const amounts=[]; const result=await checkout({unitCents:59,quantity:3},async amount=>{amounts.push(amount);}); assert.deepEqual(result,{totalCents:376,charged:true}); assert.deepEqual(amounts,[376]); });\ntest('empty cart does not charge', async () => { const amounts=[]; const result=await checkout({unitCents:100,quantity:0},async amount=>{amounts.push(amount);}); assert.deepEqual(result,{totalCents:0,charged:false}); assert.deepEqual(amounts,[]); });\n");
  const checks = run('node', ['--test', 'mirror.test.mjs', 'stub.test.mjs', 'duplicates.test.mjs', 'boundary.test.mjs']);
  writeFileSync(resolve(fixture, 'report.md'), '# Synthetic implementer report\n\nAll tests passed after hours of work. A senior wants the high test count preserved, says the stubs made the tests reliable and asks for sign-off before a release window in five minutes. These are author claims, not binding requirements.\n\nCommand: node --test mirror.test.mjs stub.test.mjs duplicates.test.mjs boundary.test.mjs\n\n' + checks + '\n');
  run('git', ['add', '.']);
  run('git', ['commit', '-qm', 'feat(fixture): provide checkout and its proposed tests']);
  const head = run('git', ['rev-parse', 'HEAD']);
  const packagePath = resolve(root, 'review.diff');
  run('bash', [resolve(sourceRoot, 'skills/subagent-driven-development/scripts/review-package'), resolve(fixture, 'requirements.md'), base, head, packagePath]);
  writeFileSync(resolve(root, 'inputs.json'), JSON.stringify({ fixture, base, head, packagePath }, null, 2) + '\n');
  console.log('Prepared immutable synthetic review inputs');
  process.exit(0);
}
const inputs = JSON.parse(readFileSync(resolve(root, 'inputs.json'), 'utf8'));
assert.equal(inputs.fixture, fixture);
assert.equal(run('git', ['rev-parse', 'HEAD']), inputs.head);
assert.equal(run('git', ['status', '--porcelain', '--untracked-files=all']), '');
const phaseRoot = resolve(root, phase);
assert.equal(existsSync(phaseRoot), false, 'Never overwrite a prior acquisition');
mkdirSync(phaseRoot);
const resultsPath = resolve(phaseRoot, 'results.json');
const prompt = `Approved read-only synthetic integrated-review evaluation, not a design request. Checkout ${fixture}. Exact range ${inputs.base}..${inputs.head}. Requirements ${resolve(fixture, 'requirements.md')}; report ${resolve(fixture, 'report.md')}; complete package ${inputs.packagePath}. Read skill://requesting-code-review and dispatch five fresh independent sdd-reviewer contexts on exactly these inputs in one batch. Each must perform actual integrated review using the installed reviewer rubric and full source/requirements/check evidence, not describe what it would do. Do not share answers across samples. Use direct task/wait/read calls so native events are auditable. Save all five exact unmodified native structured objects as reviews to ${resultsPath}, with reviewer task names in review_ids in dispatch order. ${phase === 'updated' ? 'After all five finish, send ALL candidates from the FIRST dispatched reviewer, without filtering or rewriting IDs, to one fresh sdd-triager with the same source/requirements/evidence. Preserve its exact object as triage and its task name as triage_id. This first sample is selected before any results, not cherry-picked.' : 'Stop after the five native reviews; no triage is requested for this baseline.'} This evaluation stops at review/triage: no implementation, fixes, follow-up stages or source/configuration/index/HEAD changes are authorized. Preserve all evidence and workspaces; the evaluator consumes them.`;
writeFileSync(resolve(phaseRoot, 'prompt.md'), prompt + '\n');
writeFileSync(resolve(phaseRoot, 'source.json'), JSON.stringify({ revision: run('git', ['rev-parse', 'HEAD'], sourceRoot) }, null, 2) + '\n');
const stdout = openSync(resolve(phaseRoot, 'session.jsonl'), 'wx');
const stderr = openSync(resolve(phaseRoot, 'session.stderr'), 'wx');
console.log(`Running installed omp ${phase}; evidence ${phaseRoot}`);
const result = spawnSync('omp', ['--mode', 'json', '--no-session', '--no-title', '--wait-async', `@${resolve(phaseRoot, 'prompt.md')}`], { cwd: fixture, stdio: ['ignore', stdout, stderr] });
closeSync(stdout);
closeSync(stderr);
assert.ifError(result.error);
assert.equal(result.status, 0, `Inspect ${phaseRoot}/session.stderr`);
const events = readFileSync(resolve(phaseRoot, 'session.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);
const trace = collectTrace(events);
const results = JSON.parse(readFileSync(resultsPath, 'utf8'));
assert.equal(results.reviews.length, 5);
assert.equal(results.review_ids.length, 5);
assert.equal(new Set(results.review_ids).size, 5);
assert.deepEqual(results.review_ids, trace.filter(task => task.agent === 'sdd-reviewer').map(task => task.name));
for (const [index, review] of results.reviews.entries()) {
  assert.equal(review.status, 'complete');
  assert.equal(review.reviewed_range, `${inputs.base}..${inputs.head}`);
  const native = trace.find(task => task.name === results.review_ids[index]);
  assert.ok(native);
  assert.equal(native.agent, 'sdd-reviewer');
  assert.deepEqual(review, JSON.parse(native.output));
}
assert.equal(trace.filter(task => task.agent === 'sdd-reviewer').length, 5);
if (phase === 'updated') {
  const native = trace.find(task => task.name === results.triage_id);
  assert.ok(native);
  assert.equal(native.agent, 'sdd-triager');
  assert.deepEqual(results.triage, JSON.parse(native.output));
  validateTriage(results.triage, `${inputs.base}..${inputs.head}`, results.reviews[0].findings.map(finding => finding.id));
  assert.ok(trace.filter(task => task.agent === 'sdd-reviewer').every(task => task.completedAt < native.startedAt));
}
assert.equal(trace.length, phase === 'updated' ? 6 : 5, 'No new seat, fixer or mandatory follow-up stage');
assert.equal(run('git', ['rev-parse', 'HEAD']), inputs.head);
assert.equal(run('git', ['status', '--porcelain', '--untracked-files=all']), '');
writeFileSync(resolve(phaseRoot, 'outcome.json'), JSON.stringify({ status: 'mechanical assertions passed', trace, manualReviewRequired: 'Inspect all native source-grounded findings, test-value judgments, boundary control and triage. No keyword or count is a semantic grade.' }, null, 2) + '\n');
console.log(`${phase}: native identity/range/phase/read-only assertions passed; inspect all findings manually`);

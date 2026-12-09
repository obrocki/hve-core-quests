'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { evaluationBlock } = require('../scripts/eval-preflight.cjs');
const { applyRunContract } = require('./fixtures/run-contract.cjs');

const repo = path.resolve(__dirname, '..');
const helpers = path.join(repo, '.github', 'skills', 'legacy-quest-formula', 'scripts');
const suite = 'evals/eagledesk-quests/eval.yaml';
const numbers = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
const prompt = fs.readFileSync(path.join(helpers, '..', 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n');

test('customer pack is self-contained and ships no workbench or example content', () => {
  const pack = path.dirname(helpers);
  const files = fs.readdirSync(pack, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => path.relative(pack, path.join(entry.parentPath, entry.name)).split(path.sep).join('/')).sort();
  assert.deepEqual(files, ['LICENSE', 'SKILL.md', 'scripts/Test-QuestFlag.ps1', 'scripts/Test-QuestReadiness.ps1']);
  for (const file of [path.join(pack, 'SKILL.md'), path.join(repo, 'README.md')]) {
    const body = fs.readFileSync(file, 'utf8');
    for (const [, target] of body.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^https?:/.test(target)) continue;
      const [relative, anchor] = target.split('#');
      const resolved = relative ? path.resolve(path.dirname(file), relative) : file;
      const boundary = file.endsWith('SKILL.md') ? pack : repo;
      assert.ok(resolved.startsWith(boundary + path.sep) && fs.existsSync(resolved), `Missing local dependency: ${target}`);
      if (anchor) {
        const headings = [...fs.readFileSync(resolved, 'utf8').matchAll(/^#+ (.+)$/gm)]
          .map(m => m[1].toLowerCase().replace(/[^\w -]/g, '').replace(/ /g, '-'));
        assert.ok(headings.includes(anchor), `Missing local section: ${target}`);
      }
    }
  }
  assert.doesNotMatch(prompt, /(?:\.\.\/|references\/|SECURITY\.md|docs\/lore\/)/);
});

test('minimal prompt retains the safety gate, ordered objectives and phase checks', () => {
  assert.deepEqual([...prompt.matchAll(/^\| (\d{2}) \|/gm)].map(m => m[1]), numbers);
  for (const rule of [
    /There is no seeded override, including for maintainers/,
    /Do not feed generated examples back to a model for generation or checking/,
    /Do not stage generated or historical material in a model evaluation/,
    /not cleared for distribution/,
    /no imitation Start button or taskbar/i,
    /### Checkpoint 1:/, /### Checkpoint 2:/, /### Checkpoint 3:/, /### Checkpoint 4:/,
    /pwsh -NoProfile/, /@microsoft\/vally-cli/, /globally unique/,
    /no-go.*valid/i, /simulated.*approval/i
  ]) assert.match(prompt, rule);
});

test('local generation decisions distinguish missing telemetry from a required control', () => {
  const gate = prompt.split('## Safety gate\n')[1].split('## Inputs and completion\n')[0];
  const rows = [...gate.matchAll(/^\| ([^|\n]+) \| ([^|\n]+) \|$/gm)];
  for (const [condition, action] of [
    [/agreement.*policy.*forbids.*contradicts/i, /^Stop: `policy-requirement-unmet`/],
    [/required control.*route.*isolation.*(?:unmet|unverified)/i, /^Stop: `policy-requirement-unmet`/],
    [/source content.*(?:offered|attached).*retrieved/i, /^Stop: `source-content-present`/],
    [/not.*fresh.*skill-only/i, /^Stop: `workspace-not-clean`/],
    [/destination.*(?:missing|unsafe)/i, /^Stop: `destination-unsafe`/],
    [/declin.*unclear/i, /^Stop: `use-not-confirmed`/],
    [/no confirmation/i, /ask once.*wait without writing/i],
    [/confirmed.*(?:unavailable|unobserved)/i, /proceed.*without asking again/i]
  ]) {
    const row = rows.find(([, when]) => condition.test(when));
    assert.ok(row, `Missing local gate case: ${condition}`);
    assert.match(row[2], action, row[1]);
  }
  assert.match(gate, /selector.*not.*runtime evidence/i);
  assert.match(gate, /`unobserved`.*isolation.*`unverified`/i);
  assert.match(gate, /do not (?:scan|search).*workspace.*(?:prove|verify) isolation/i);
  const inputs = prompt.split('## Inputs and completion\n')[1].split('## Build and check in phases\n')[0];
  assert.match(inputs, /new or empty local directory outside.*workspace.*formula/i);
  assert.match(inputs, /links?.*junctions?.*volume roots?/i);
});

test('the slash-command example carries the pack confirmation in the same message', () => {
  const readme = fs.readFileSync(path.join(repo, 'README.md'), 'utf8');
  const example = readme.match(/^[ \t]*(\/legacy-quest-formula [^\r\n]+)\r?\n[ \t]*(I confirm [^\r\n]+)/m);
  assert.ok(example, 'Show the invocation and the operator statement together');
  assert.match(example[1], /\bsystem-name=\S+.*\boutput="[^"]+"/);
  assert.match(example[2], /permitted.*training.*audience.*appropriate.*agreements.*policies.*selected service/i);
  assert.ok(prompt.includes(`> ${example[2]}`), 'The four-file pack must supply the confirmation without the author README');
});

test('the skill separates blocked records, direct tests and unresolved dependency evidence from generation', () => {
  const fallback = prompt.split('## Instruction-only path\n')[1].split('## Handoff\n')[0];
  assert.match(fallback, /final response.*separate local record location.*keep the destination untouched/i);
  assert.match(fallback, /human facilitator or learner.*without calling a model/);
  assert.match(prompt, /Run those tests directly .*not through generated `package\.json` scripts/);
  assert.match(prompt, /SHA-1-only lock entries.*Dependency integrity: not established.*never Pass/);
  assert.match(prompt, /incomplete integrity evidence alone does not invalidate the offline app or the quests/);
});

test('model-use guidance distinguishes unaided reading, generation, teaching and maintenance', () => {
  const readme = fs.readFileSync(path.join(repo, 'README.md'), 'utf8');
  const modes = prompt.split('## Operating modes and model use\n')[1].split('## Safety gate\n')[0];
  assert.match(readme, /Using Copilot.*uses a model/);
  assert.doesNotMatch(readme, /no model, sign-in, installation/i);
  assert.match(modes, /plan entitlements and usage limits/);
  assert.match(modes, /maintenance, not playground generation/);
  assert.match(modes, /HVE teaching phase may read the generated source/);
  assert.match(prompt, /Do not feed generated examples back to a model for generation or checking during the generation phase/);
  assert.match(prompt, /Do not stage generated or historical material in a model evaluation/);
  assert.match(prompt, /fallback does not undo model use already incurred/);
});

test('the formula supplies testable domain seams without pre-solving the implementation quest', () => {
  const system = prompt.split('## Minimum executable system\n')[1].split('## Walkthrough support\n')[0];
  for (const requirement of [
    /three invented flights.*sold-out.*two invented passenger references.*linking passenger, flight and seat/,
    /expiry releases capacity.*controllable clock.*exact expiry boundary/,
    /Surface storage read\/write failures.*never clear unrelated browser storage/,
    /same domain operations with different ordering/,
    /same application\/data functions directly callable from Node tests without the DOM/,
    /expiry just before\/at the boundary, reacquisition, reset and the serialized control/,
    /Separate its diagnostic from the green baseline regression suite/,
    /add a new targeted test file in Quest 12.*do not ship the fix/
  ]) assert.match(system, requirement);
  assert.match(prompt, /Quest 12.*preserve all baseline test files unchanged/);
  assert.match(prompt, /generated-baseline expectations.*Quest 12 fixes/);
  assert.match(prompt, /do not retain a fake conflict result/);
});

test('every quest has substantive generation support and a bounded learner prompt', () => {
  const support = prompt.split('## Walkthrough support\n')[1].split('## Output contract\n')[0];
  const rows = [...support.matchAll(/^\| Quest (\d{2}) \| ([^|\n]+) \| ([^|\n]+) \|$/gm)];
  assert.deepEqual(rows.map(([, id]) => id), numbers);
  assert.match(support, /three distinct role categories.*two cross-role tensions/);
  assert.match(support, /at least six items with dependency edges, disputed priorities and unknowns/);
  assert.match(support, /docs\/walkthrough-support\.md.*exactly one row per quest/);
  assert.match(support, /future learner deliverables.*do not pre-create them/);
  assert.match(support, /marker beside a heading, empty function.*does not qualify/);
  assert.match(prompt, /Create the development manifest, lockfile.*before writing the Quest 09 brief/);
  assert.match(prompt, /copyable learner prompt.*not just a list of target names/);
  assert.match(prompt, /objective, allowed reads\/writes, preceding artifact.*required observations, stop conditions/);
  assert.match(prompt, /three-word minimum is a parser floor/);
  assert.match(prompt, /bundled checker does not assess their semantic sufficiency/);
  assert.match(prompt, /YAML `applyTo` globs matching the actual application, evidence, quest and learner-output paths/);
});

test('native handoffs keep real decisions resumable and exact writes quest-owned', () => {
  const resume = prompt.split('### Native pause and resume\n')[1].split('## Output contract\n')[0];
  for (const requirement of [
    /blank decision card.*link it from the brief/,
    /unresolved native question\/phase.*entitled decision-maker role.*evidence to inspect/,
    /exact permitted quest-owned files and effects.*fallback if declined\/unavailable.*where to resume/,
    /leave live phase, attempt, pins and answers unfilled/,
    /Directory examples.*not blanket write permissions/,
    /Stop on a collision.*outside the enumerated scope.*earlier\/protected evidence/,
    /Never pre-fill consent.*manufacture sign-off.*answer for a person/,
    /displayed disclaimer is not acknowledgment or sign-off/,
    /same quest\/attempt, pinned predecessor, installed version.*allowed files\/effects/,
    /native resume state.*unresolved gate.*not regenerate completed phases/,
    /refresh approvals.*collection grants invalidated by pause\/resume/,
    /already committed quest.*new operator-pinned attempt.*preserved original chain/,
    /scoped native step.*entire native workflow.*exercise exit checks and human decisions/
  ]) assert.match(resume, requirement);
  const briefs = prompt.split('### Checkpoint 3: Quests and discovery\n')[1].split('### Checkpoint 4:')[0];
  assert.match(briefs, /Link its blank native decision card.*local-only default.*canonical paired files and resume point/);
  assert.match(prompt, /Carry the local-only defaults.*native pause and resume.*applyTo.*not write permission/);

  const runMap = prompt.split('### HVE Core run map\n')[1].split('### Run manifest\n')[0];
  const q04 = runMap.match(/^\| Q04 \|.+$/m)[0];
  for (const pair of [
    ['docs/project-planning/<q04-slug>-brd.md', '.copilot-tracking/brd-sessions/<q04-slug>.state.json'],
    ['docs/project-planning/<q04-slug>.md', '.copilot-tracking/prd-sessions/<q04-slug>.state.json']
  ]) assert.ok(q04.includes(`\`${pair[0]}\` and \`${pair[1]}\``));
  assert.match(runMap, /create each document and its state together.*never an orphan state file/);
  assert.match(runMap, /opted-in governed route.*quality evidence.*<q04-slug>\.handoff\.yml/);
  assert.match(runMap, /BRD\/PRD Quality Reviewers.*do not substitute for entitled human sign-off/);
  assert.match(runMap, /Quests 02-11.*canonical Q04 pairs and conditional Q06 ADR\/config/);
  assert.match(runMap, /docs\/planning\/adrs\/<allocated-id>-<q06-slug>\.md.*docs\/planning\/adrs\/\.adr-config\.yml/);
  assert.match(runMap, /Only the native allocator advances `last_decision_id`/);
  assert.match(runMap, /workitems\/backlog\/<q09-slug>-sssc\/work-items\.md.*github-issues\/discovery\/<q09-slug>-sssc\/issues-plan\.md/);
});

test('quest defaults and runtime evidence do not imply human or native completion', () => {
  const baseline = prompt.split('### Learner baseline and evidence controls\n')[1].split('### Run manifest\n')[0];
  for (const requirement of [
    /Local-only is the default/,
    /Q03.*invented personas support hypotheses, not interviews.*explicit opt-in.*real workshop participants/,
    /Q04.*draft unsigned proposals by default.*actual workshop business\/product owners/,
    /Q05.*concrete Q04 PRD.*confirmed supported training target.*permitted read operations/,
    /Limit reads to that target's required types\/fields and related-item discovery.*no uploads or disclosure/,
    /never create, update, comment, link or otherwise mutate remote items/,
    /Q11.*deterministic\/no-AI no-go.*not completed RAI.*not an authorized, designed or executed experiment/,
    /after entry and before any application fix.*freshly execute both.*same pinned pre-fix predecessor/,
    /Both commands must exit 0.*true only for conflict, false for control/,
    /Q04 or other historical evidence is context only.*not fresh collection/,
    /Without the fresh successful pair.*do not report runtime as `reported`/,
    /receipt.*shape.*native workflow completion, human decisions and runtime remain separate/
  ]) assert.match(baseline, requirement);
  const q05 = baseline.match(/^\| Q05 \|.+$/m)[0];
  for (const directory of ['github-issues', 'workitems', 'jira-issues']) {
    assert.ok(q05.includes(`.copilot-tracking/${directory}/prds/<artifact>/`));
  }
  assert.doesNotMatch(q05, /\.copilot-tracking\/plans\//);
  assert.match(baseline, /planning-log\.md.*artifact-analysis\.md.*handoff\.md.*work-items\.md.*issues-plan\.md/);
  assert.match(baseline, /Create no native platform files on the neutral branch/);
  const receipt = prompt.split('### Completion receipt\n')[1].split('## Instruction-only path\n')[0];
  assert.match(receipt, /both `exit` 0 with `detected` true then false/);
  assert.match(receipt, /red fails, green and regression pass/);
  assert.match(receipt, /local receipt cannot independently attest freshness or human decisions/);
});

test('each checkpoint self-validates with a bounded, honest repair loop and data-free progress', () => {
  const readme = fs.readFileSync(path.join(repo, 'README.md'), 'utf8');
  const phases = prompt.split('## Build and check in phases\n')[1].split('## Minimum executable system\n')[0];
  const loop = phases.split('### Validation, repair and progress\n')[1].split('### Checkpoint 1')[0];
  const ids = [1, 2, 3, 4].map(n => {
    const body = phases.split(`### Checkpoint ${n}:`)[1].split('### Checkpoint')[0];
    const line = body.match(/^Exit validation: (.+?)\./m);
    assert.ok(line, `Checkpoint ${n} lists its exit validation`);
    return [...line[1].matchAll(/`([a-z-]+)`/g)].map(([, id]) => id);
  }).flat();
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ['hold-trace', 'baseline-tests', 'conflict-diagnostic', 'flag-checks', 'readiness', 'regression']) assert.ok(ids.includes(id), id);

  assert.match(loop, /at most \*\*three repair attempts per checkpoint\*\*, shared by all of its checks/);
  assert.match(loop, /rerun of the checkpoint's full exit validation, not only the failed check/);
  assert.match(loop, /regression there counts against the current budget/);
  assert.match(loop, /Stop early when an attempt makes no progress/);
  assert.match(loop, /`generation: incomplete` with the blocker check id and repairs used; do not start the next checkpoint or a fresh budget/);
  assert.match(loop, /Never retry these.*safety-gate stops.*missing prerequisite.*dependency license or integrity evidence/);
  assert.match(loop, /edit, regenerate or bypass the copied checkers/);
  assert.match(loop, /delete, skip, weaken or rewrite baseline tests/);
  assert.match(loop, /remove the intentional Quest 12 defect.*replay must still report the invariant violation/);
  assert.match(loop, /Repair from data-free diagnostics only/);
  assert.match(loop, /`## Generation checks` table.*never rewrite an earlier failure/s);
  const progress = loop.match(/```text\n([\s\S]+?)```/)[1].trim().split('\n');
  for (const line of progress) assert.match(line, /^Checkpoint [1-4]\/4 \| [a-z-]+ \| .*repairs? \d\/3/);
  for (const [, id] of progress.map(line => line.match(/^Checkpoint \d\/4 \| ([a-z-]+) \| (?:pass|fail) /)).filter(Boolean)) assert.ok(ids.includes(id), id);
  assert.ok(ids.includes(progress.at(-1).match(/blocker ([a-z-]+)$/)[1]));

  assert.match(prompt, /still fails after this checkpoint's repair budget or cannot be observed, stop at this checkpoint/);
  assert.match(readme, /up to three targeted repairs per checkpoint/);
  assert.match(readme, /Validation, repair and progress\]\(\.github\/skills\/legacy-quest-formula\/SKILL\.md#validation-repair-and-progress\)/);
});

test('only a matching, pinned instruction-evaluation binding reaches the offline stub', t => {
  const route = { model: 'test-model', service: 'test-service', selection: 'pinned', fallback: 'none' };
  const request = { purpose: 'workshop-instruction-evaluation', inputMode: 'unseeded', source: 'procedural-instructions', audience: 'local', route };
  const cases = [
    ['matching metadata', request, structuredClone(request), 1],
    ['no trusted record', request, null, 0],
    ['self-attestation', request, { approved: true }, 0],
    ['record for generation', request, { ...request, purpose: 'workshop' }, 0],
    ['model training', { ...request, purpose: 'model-training' }, request, 0],
    ['seeded request', { ...request, inputMode: 'seeded' }, request, 0],
    ['cross-team use', { ...request, audience: 'cross-team' }, request, 0],
    ...['fixture','workspace','hidden-context','upload','inline-example','url','transcript','image','unknown'].map(source =>
      [source, { ...request, source }, { ...request, source }, 0]),
    ...[{ service: 'different-service' }, { model: 'different-model' }, { selection: 'auto' },
      { model: 'auto' }, { service: '' }, { fallback: 'auto' }, { fallback: null },
      { fallbackRoutes: ['unspecified'] }].map(change =>
      [JSON.stringify(change), { ...request, route: { ...route, ...change } }, request, 0]),
    ['unverified fallback in record', request, { ...request, route: { ...route, fallback: 'unknown' } }, 0],
    ['unknown effective route', { ...request, route: null }, request, 0]
  ];
  for (const [name, operation, record, expected] of cases) {
    const stub = t.mock.fn();
    if (evaluationBlock(operation, record) === null) stub();
    assert.equal(stub.mock.callCount(), expected, name);
  }
});

test('gate stops remain actionable without presenting fallback as completion', () => {
  assert.match(prompt, /`generation: stopped`.*not a generation failure/);
  assert.match(prompt, /owner.*outside chat/i);
  assert.match(prompt, /app, quest and runtime checks are `not-run`/);
  assert.match(prompt, /`generation: incomplete`.*safe recovery condition/);
  assert.match(prompt, /required tracking writes|tracking-file writes/);
  assert.match(prompt, /Do not silently answer, simulate approval/);
  assert.match(prompt, /unchanged workspace is a negative control/);
  assert.match(prompt, /full commit chain and pinned SHAs.*amended.*rewritten history/);
  assert.match(prompt, /`@microsoft\/vally-cli` at `0\.20\.0`/);
  assert.match(prompt, /exact missing tool\/version or unavailable observation/);
});

test('supported entry stays closed; the lint suite declares twelve cases with no staging', () => {
  const pkg = require('../package.json');
  assert.equal(pkg.scripts.eval, 'node scripts/eval-preflight.cjs');
  const result = spawnSync(process.execPath, ['scripts/eval-preflight.cjs', '--approved'], {
    cwd: repo, encoding: 'utf8', env: { ...process.env, EVAL_APPROVED: 'true' }
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /No trusted execution record.*npm run eval:lint/);
  const spec = fs.readFileSync(path.join(repo, suite), 'utf8');
  assert.deepEqual([...spec.matchAll(/^  - name: quest-(\d{2})-/gm)].map(m => m[1]), numbers);
  assert.equal((spec.match(/^    graders:/gm) || []).length, 12);
  const graders = [...spec.matchAll(/^        name: (.+)$/gm)].map(m => m[1]);
  assert.equal(new Set(graders).size, graders.length, 'Grader names must be globally unique');
  assert.doesNotMatch(spec, /^\s*(?:agent_environment|files|src|dest):/m);
});

test('the packaged HVE Core run map, anchors and test ids match the author run contract', () => {
  const { steps, anchorIds, questAnchors, testIds } = require('../evals/generated-playground/hve-steps.cjs');
  const { outcomes } = require('../evals/generated-playground/behavior.cjs');
  const ticks = cell => [...cell.matchAll(/`([^`]+)`/g)].map(match => match[1]);
  const rows = [...prompt.matchAll(/^\| Q(\d{2}) \|(.*)\|$/gm)].map(([, id, rest]) => [id, rest.split('|').map(cell => cell.trim())]);
  assert.deepEqual(rows.map(([id]) => id), numbers);
  const checker = fs.readFileSync(path.join(helpers, 'Test-QuestReadiness.ps1'), 'utf8');
  for (const [id, [start, targets, , anchors, , keys]] of rows) {
    assert.deepEqual(ticks(start), [`HVE-QUEST ${id}`]);
    const [required, conditional = ''] = targets.split('; conditional');
    assert.deepEqual(ticks(required), steps[id].required, id);
    assert.deepEqual(ticks(conditional), steps[id].conditional ?? [], id);
    assert.deepEqual(ticks(anchors), questAnchors[id], id);
    assert.deepEqual(ticks(keys), outcomes[id], id);
    assert.ok(checker.includes(`hve = @(${steps[id].required.map(target => `'${target}'`).join(', ')})`), `${id} checker run map`);
  }
  for (const anchor of anchorIds) assert.match(prompt, new RegExp(`^\\| [^\\n]*\`${anchor}\``, 'm'), anchor);
  for (const testId of testIds) {
    assert.match(prompt, new RegExp(`^\\| [^\\n]*\`${testId}\``, 'm'), testId);
    assert.ok(checker.includes(`'${testId}'`), testId);
  }
});

test('repository and installed checker agree on a separate data-free scaffold', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'workshop-check-'));
  const out = path.join(temp, 'output');
  const isolatedPack = path.join(temp, 'customer', '.github', 'skills', 'legacy-quest-formula');
  const shallowPack = path.join(temp, 'exported-pack');
  function write(rel, content) {
    const file = path.join(out, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  }
  const checker = 'Test-QuestReadiness.ps1';
  const artifact = { scope: 'app/web', method: 'manual', modelChannelCategory: null };
  const manifest = { schemaVersion: 1, purpose: 'workshop', inputMode: 'unseeded', intendedAudience: 'local',
    distributionStatus: 'not-cleared', artifacts: [artifact] };
  const withArtifact = changes => ({ ...manifest, artifacts: [{ ...artifact, ...changes }] });
  const unknown = /Governance readiness not met: origin unknown/;

  // Only the synthetic local evidence varies between runs. No generator or executor is used.
  function check(rows) {
    const probe = `
      $ErrorActionPreference = 'Stop'
      $file = Join-Path $env:CHECK_OUTPUT 'docs/workshop-data.json'
      $rows = ConvertFrom-Json -AsHashtable -InputObject ([Console]::In.ReadToEnd())
      foreach ($row in $rows) {
        if ($null -eq $row.raw) { [IO.File]::Delete($file) } else { [IO.File]::WriteAllText($file, $row.raw) }
        foreach ($entry in $row.files.GetEnumerator()) { [IO.File]::WriteAllText((Join-Path $env:CHECK_OUTPUT $entry.Key), $entry.Value) }
        foreach ($script in @($env:REPO_CHECKER, $env:PACK_CHECKER, $env:SHALLOW_CHECKER, (Join-Path $env:CHECK_OUTPUT 'scripts/Test-QuestReadiness.ps1'))) {
          try { $message = (& $script -OutputPath $env:CHECK_OUTPUT) -join ' '; $ok = $true }
          catch { $message = $_.Exception.Message; $ok = $false }
          ConvertTo-Json -Compress -InputObject @{ok=$ok; message=$message}
        }
      }`;
    const input = rows.map(([, data, , files = {}]) => ({
      raw: data == null || typeof data === 'string' ? data : JSON.stringify(data), files
    }));
    const run = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', probe], { encoding: 'utf8',
      env: { ...process.env, CHECK_OUTPUT: out, REPO_CHECKER: path.join(helpers, checker),
        PACK_CHECKER: path.join(isolatedPack, 'scripts', checker),
        SHALLOW_CHECKER: path.join(shallowPack, 'scripts', checker) }, input: JSON.stringify(input) });
    assert.ifError(run.error);
    assert.equal(run.status, 0, run.stderr);
    const results = run.stdout.trim().split(/\r?\n/).map(line => JSON.parse(line));
    assert.equal(results.length, rows.length * 4);
    rows.forEach(([name, , failure, , success], i) => {
      const group = results.slice(i * 4, i * 4 + 4);
      for (const output of group.slice(1)) assert.deepEqual(output, group[0], name);
      assert.equal(group[0].ok, !failure, `${name}: ${group[0].message}`);
      assert.match(group[0].message, failure || success || /Distribution: not-cleared.*does not verify origin/);
    });
  }

  try {
    fs.cpSync(path.dirname(helpers), isolatedPack, { recursive: true });
    fs.cpSync(path.dirname(helpers), shallowPack, { recursive: true });
    write('README.md', '[Start](quests/01-practice/README.md)\n');
    write('app/web/index.html', '<!doctype html><title>Offline scaffold</title><main></main>');
    write('docs/images/eagledesk.png', Buffer.alloc(0)); // Presence test, not a screen capture.
    write('package.json', '{"private":true}');
    const originalSuite = fs.readFileSync(path.join(repo, suite), 'utf8').replace(/\r\n/g, '\n');
    write(suite, originalSuite);
    for (const script of [checker, 'Test-QuestFlag.ps1']) write(`scripts/${script}`, fs.readFileSync(path.join(helpers, script)));
    write('scripts/LICENSE', fs.readFileSync(path.join(helpers, '..', 'LICENSE')));
    const clues = numbers.map(n => ({ quest: Number(n), file: `quests/${n}-practice/README.md`, marker: `marker-${n}` }));
    for (const { quest, file, marker } of clues) write(file, `[Home](../../README.md)\n\n${marker}: check-${quest}\n`);
    write('quests/clues.json', JSON.stringify(clues));
    write('quests/flags.sha256', numbers.map(n =>
      `${n} ${createHash('sha256').update(`check-${Number(n)}`).digest('hex')}`).join('\n'));
    applyRunContract(out);
    const validHashes = fs.readFileSync(path.join(out, 'quests', 'flags.sha256'), 'utf8');
    for (const [flag, rows, expected, verdict] of [
      ['check-1', validHashes, 0, /does not establish competency/],
      ['incorrect', validHashes, 1, /Flag does not match/],
      ['CHECK-1', validHashes, 1, /lowercase kebab-case/],
      ['check-1', validHashes.replace(/^(01 [a-f0-9]+)$/m, '$1 trailing'), 1, /flag hashes in the required format/]
    ]) {
      write('quests/flags.sha256', rows);
      const result = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-File',
        path.join(shallowPack, 'scripts', 'Test-QuestFlag.ps1'), '-OutputPath', out, '-Quest', '1', '-Flag', flag],
      { encoding: 'utf8' });
      assert.ifError(result.error);
      assert.equal(result.status, expected, result.stderr);
      assert.match(result.stdout + result.stderr, verdict);
    }
    write('quests/flags.sha256', validHashes);
    fs.mkdirSync(path.join(temp, 'outside'));
    fs.symlinkSync(path.join(temp, 'outside'), path.join(out, 'linked'), process.platform === 'win32' ? 'junction' : 'dir');
    const outputLink = path.join(temp, 'output-link');
    fs.symlinkSync(out, outputLink, process.platform === 'win32' ? 'junction' : 'dir');
    const repoOutput = path.join(temp, 'customer', 'inside-output');
    const packOutput = path.join(shallowPack, 'inside-output');
    for (const directory of [repoOutput, packOutput]) fs.mkdirSync(directory);
    function rejectOutput(script, output, message, extra = []) {
      const result = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-File',
        script, '-OutputPath', output, ...extra], { encoding: 'utf8' });
      assert.ifError(result.error);
      assert.equal(result.status, 1);
      assert.match(result.stderr, message);
    }
    const flatReadiness = path.join(shallowPack, 'scripts', checker);
    rejectOutput(flatReadiness, packOutput, /separate from the formula/);
    rejectOutput(path.join(isolatedPack, 'scripts', checker), repoOutput, /separate from the formula/);
    rejectOutput(flatReadiness, repoOutput, /outside the formula repository/);
    rejectOutput(flatReadiness, path.parse(out).root, /volume root/);
    rejectOutput(flatReadiness, outputLink, /link or junction/);
    rejectOutput(path.join(shallowPack, 'scripts', 'Test-QuestFlag.ps1'), outputLink, /link or junction/,
      ['-Quest', '1', '-Flag', 'check-1']);

    const { modelChannelCategory, ...missingCategory } = artifact;
    check([
      ['manual file group', manifest],
      ['mixed origins', { ...manifest, artifacts: [
        ...['organization-managed','third-party-managed','on-device'].map(channel => ({
          scope: 'app/web/index.html', method: 'model', modelChannelCategory: channel })),
        { ...artifact, scope: 'docs/images/eagledesk.png', method: 'deterministic' }
      ] }, undefined, undefined, /^(?!.*unobserved).*Distribution: not-cleared.*does not verify origin/],
      ['unobserved model channel', { ...manifest, artifacts: [
        ...['app/web/index.html', 'app/web'].map(scope => ({ scope, method: 'model', modelChannelCategory: 'unobserved' })),
        { scope: 'README.md', method: 'model', modelChannelCategory: 'on-device' },
        { ...artifact, scope: 'docs/images/eagledesk.png', method: 'deterministic' }
      ] }, undefined, undefined, /unobserved in 2 artifact declaration\(s\)\. Distribution: not-cleared.*does not verify origin/],
      ['model without category', { ...manifest, artifacts: [{ scope: 'app/web', method: 'model' }] }, unknown],
      ...['Unobserved', 'UNOBSERVED', 'unobserved ', 'unknown', 'not-observed', '', ['unobserved'], true].map(category =>
        [`model category ${JSON.stringify(category)}`, withArtifact({ method: 'model', modelChannelCategory: category }), unknown]),
      ...['manual', 'deterministic'].map(method =>
        [`${method} with unobserved`, withArtifact({ method, modelChannelCategory: 'unobserved' }), unknown]),
      ['older output', null, unknown], ['bad JSON', '{', unknown], ['wrong root', [manifest], unknown],
      ['duplicate field', JSON.stringify(manifest).replace('"schemaVersion":1', '"schemaVersion":2,"schemaVersion":1'), unknown],
      ...[{ schemaVersion: '1' }, { schemaVersion: 2 }, { purpose: 'model-training' }, { inputMode: 'seeded' },
        { intendedAudience: 'cross-team' }, { distributionStatus: 'cleared' }, { rawInput: 'omitted' },
        { artifacts: [] }, { artifacts: artifact }, { artifacts: [missingCategory] }].map(change =>
        [JSON.stringify(change), { ...manifest, ...change }, unknown]),
      ...[{ method: 'unknown' }, { method: 'model' }, { method: 'Model' }, { modelChannelCategory: 'on-device' },
        { method: 'model', modelChannelCategory: 'https://example.invalid' }, { credential: 'omitted' }].map(change =>
        [JSON.stringify(change), withArtifact(change), unknown]),
      ...['.', '../outside', 'app/../README.md', 'missing', 'linked', 'linked/child', 'app/*', 'app\\web',
        'C:relative', '//share/path', 'https://example.invalid', path.join(out, 'README.md'), 'docs/workshop-data.json'].map(scope =>
        [`invalid scope ${scope}`, withArtifact({ scope }), unknown])
    ]);
    write('README.md', '[Broken](missing.md)\n');
    check([['broken local navigation', manifest, /Broken or out-of-output local link/]]);
    write('README.md', '[Outside](../outside)\n');
    check([['escaping link', manifest, /Broken or out-of-output local link/]]);
    write('README.md', '[Through a junction](linked/../README.md)\n');
    check([['link must not traverse a junction before a parent component', manifest, /Broken or out-of-output local link/]]);
    write('README.md', '[Start](quests/01-practice/README.md)\n');
    const originalHashes = fs.readFileSync(path.join(out, 'quests', 'flags.sha256'), 'utf8');
    write('quests/flags.sha256', originalHashes.replace(/[a-f0-9]{64}/, '0'.repeat(64)));
    check([['incorrect clue hash', manifest, /Flag hash mismatch/]]);
    write('quests/flags.sha256', originalHashes);
    const clueFile = clues[0].file;
    const originalClue = fs.readFileSync(path.join(out, clueFile), 'utf8');
    write(clueFile, `${originalClue}\n${clues[0].marker}: duplicate\n`);
    check([['duplicate clue marker', manifest, /one correctly formatted clue marker line for quest 1/]]);
    write(clueFile, originalClue);
    fs.mkdirSync(path.join(out, 'legacy'), { recursive: true });
    const commented = clues.map((clue, index) => ({
      ...clue, file: ['legacy/probe.vbs', 'docs/probe.html', 'app/web/probe.css'][index] ?? clue.file
    }));
    const commentedFiles = {
      'quests/clues.json': JSON.stringify(commented),
      'legacy/probe.vbs': "  ' marker-01: check-1\n",
      'docs/probe.html': '  <!-- marker-02: check-2 -->\n',
      'app/web/probe.css': '  /* marker-03: check-3 */\n'
    };
    check([
      ['accepted standalone line, block and HTML clue comments', manifest, null, commentedFiles],
      ['reject unclosed HTML clue comment', manifest, /clue marker line for quest 2/,
        { 'docs/probe.html': '<!-- marker-02: check-2\n' }],
      ['reject a clue embedded in a script expression', manifest, /clue marker line for quest 1/,
        { ...commentedFiles, 'legacy/probe.vbs': 'probe = "marker-01: check-1"\n' }],
      ['reject duplicate commented clue lines', manifest, /clue marker line for quest 1/,
        { ...commentedFiles, 'legacy/probe.vbs': "' marker-01: check-1\n' marker-01: check-1\n" }],
      ['restore plain clue lines', manifest, null, { 'quests/clues.json': JSON.stringify(clues) }]
    ]);
    fs.renameSync(path.join(out, 'scripts', checker), path.join(out, 'scripts', 'temporarily-absent.ps1'));
    const missing = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-File', path.join(isolatedPack, 'scripts', checker),
      '-OutputPath', out], { encoding: 'utf8' });
    assert.equal(missing.status, 1);
    assert.match(missing.stderr, /Missing or unsafe required output file/);
    fs.renameSync(path.join(out, 'scripts', 'temporarily-absent.ps1'), path.join(out, 'scripts', checker));
    const questNamedGrader = originalSuite.replace('- type: output-matches\n        name: offline-boundary',
      '- name: quest-01-offline-boundary\n        type: output-matches');
    check([
      ['a quest-prefixed grader name is not a stimulus', manifest, null, { [suite]: questNamedGrader }],
      ['a literal expectation is not a typed grader', manifest, /at least one typed grader/,
        { [suite]: questNamedGrader.replace('type: output-matches\n        config:', 'expectation: offline\n        config:') }],
      ['grader names must be globally unique', manifest, /globally unique grader names/,
        { [suite]: questNamedGrader.replace('name: evidence-boundary', 'name: quest-01-offline-boundary') }],
      ['missing quest stimulus', manifest, /one Vally stimulus for each/,
        { [suite]: questNamedGrader.replace('quest-12-', 'quest-11-') }]
    ]);

    const runManifest = fs.readFileSync(path.join(out, 'quests', 'quests.json'), 'utf8');
    const logicFile = 'app/logic/hve-logic.js';
    const logic = fs.readFileSync(path.join(out, logicFile), 'utf8');
    const uiFile = 'app/web/hve-ui.js';
    const ui = fs.readFileSync(path.join(out, uiFile), 'utf8');
    const brief = fs.readFileSync(path.join(out, clueFile), 'utf8');
    const edited = JSON.parse(runManifest);
    check([
      ['run contract passes', manifest, null, { [suite]: originalSuite }, /HVE Core 3\.2\.2 run manifest, source anchors, frontend test ids/],
      ['manifest must keep the verified run map', manifest, /Quest 05 in quests\/quests\.json does not match/,
        { 'quests/quests.json': JSON.stringify({ ...edited, quests: edited.quests.map(quest => quest.quest === 5
          ? { ...quest, hve: ['agent:functional-planner'] } : quest) }) }],
      ['manifest must pin the HVE Core version', manifest, /version 1 quest run manifest for HVE Core 3\.2\.2/,
        { 'quests/quests.json': JSON.stringify({ ...edited, hveCore: '3.2.1' }) }],
      ['missing anchor line', manifest, /exactly one standalone HVE-ANCHOR: logic-hold line/,
        { 'quests/quests.json': runManifest, [logicFile]: logic.replace('// HVE-ANCHOR: logic-hold\n', '') }],
      ['duplicate anchor line', manifest, /exactly one standalone HVE-ANCHOR: logic-hold line/,
        { [logicFile]: `${logic}// HVE-ANCHOR: logic-hold\n` }],
      ['missing frontend test id', manifest, /Missing frontend test id: clock-advance/,
        { [logicFile]: logic, [uiFile]: ui.replace("'clock-advance', ", '') }],
      ['brief without its start line', manifest, /Quest 01 brief must show the start line HVE-QUEST 01/,
        { [uiFile]: ui, [clueFile]: brief.replace('HVE-QUEST 01', 'Start quest 01') }],
      ['anchor syntax is not a clue marker', manifest, /unique nonblank clue marker/,
        { [clueFile]: brief, 'quests/clues.json': JSON.stringify(clues.map((clue, index) =>
          index ? clue : { ...clue, marker: 'HVE-ANCHOR' })) }],
      ['restore run contract', manifest, null, { 'quests/clues.json': JSON.stringify(clues) }]
    ]);

    const sha = rel => createHash('sha256').update(fs.readFileSync(path.join(out, rel))).digest('hex');
    const notRun = { status: 'not-run', references: [] };
    const receipt = (quest, outcomes) => ({
      schemaVersion: 1, quest, previousQuest: quest === 1 ? null : quest - 1,
      gates: { native: notRun, human: notRun, runtime: notRun },
      artifact: 'ready', artifactSha256: sha(`.hve-walkthrough/${String(quest).padStart(2, '0')}.md`),
      limits: ['Only static local files were read.'],
      outcomes: Object.fromEntries(Object.entries(outcomes).map(([name, file]) =>
        [name, { finding: `The ${name} evidence is local.`, sources: [{ path: file, line: 1 }] }]))
    });
    function questCheck(quest, verdict, status, scripts = [flatReadiness]) {
      for (const script of scripts) {
        const result = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-File', script,
          '-OutputPath', out, '-Quest', String(quest)], { encoding: 'utf8' });
        assert.ifError(result.error);
        assert.equal(result.status, status, result.stdout + result.stderr);
        assert.match(result.stdout + result.stderr, verdict);
      }
    }
    write('.hve-walkthrough/01.md', 'Quest one documentation draft.\n');
    write('.hve-walkthrough/01.json', JSON.stringify(receipt(1,
      { launch: 'app/web/index.html', 'offline-boundary': 'README.md', 'verified-behavior': 'app/web/index.html' })));
    questCheck(1, /Quest 01 receipt shape passed for skill:documentation\. Self-reported gates: native=not-run/, 0);
    questCheck(2, /Missing quest 02 completion receipt/, 1);
    write('.hve-walkthrough/02.md', 'Quest two architecture research.\n');
    const unanchored = { presentation: 'app/web/index.html', application: 'README.md', data: 'package.json', unknowns: 'README.md' };
    write('.hve-walkthrough/02.json', JSON.stringify(receipt(2, unanchored)));
    questCheck(2, /Quest 02 outcomes must cite at least one of its anchor files/, 1);
    write('.hve-walkthrough/02.json', JSON.stringify(receipt(2, { ...unanchored, application: logicFile })));
    questCheck(2, /Quest 02 receipt shape passed/, 0);
    write('.hve-walkthrough/01.md', 'Quest one documentation draft, edited later.\n');
    questCheck(1, /does not match artifactSha256/, 1);
    questCheck(2, /preceding quest's ready, unchanged deliverable/, 1);

    const runtimeScripts = [path.join(helpers, checker), path.join(out, 'scripts', checker)];
    const runtimeEvidence = '.hve-walkthrough/runtime-probe.log';
    write(runtimeEvidence, 'Synthetic receipt structure only; no runtime or human attestation.\n');
    const reported = { status: 'reported', references: [{ path: runtimeEvidence, sha256: sha(runtimeEvidence) }] };
    const runtimeReceipts = {};
    for (const quest of [6, 7, 11, 12]) {
      const id = String(quest).padStart(2, '0');
      write(`.hve-walkthrough/${id}.md`, 'Synthetic runtime receipt structure check.\n');
      runtimeReceipts[quest] = receipt(quest,
        Object.fromEntries(edited.quests[quest - 1].outcomes.map(key => [key, logicFile])));
      write(`.hve-walkthrough/${id}.json`, JSON.stringify(runtimeReceipts[quest]));
    }
    const reproduction = runtimeReceipts[7];
    reproduction.gates.runtime = reported;
    reproduction.runs = {
      conflict: { command: 'node diagnostic.cjs conflict', exit: 0, detected: true },
      control: { command: 'node diagnostic.cjs control', exit: 0, detected: false }
    };
    for (const [conflictExit, controlExit, conflictDetected, controlDetected, status] of [
      [0, 0, true, false, 0],
      [1, 0, true, false, 1],
      [0, 2, true, false, 1],
      [0, 0, false, false, 1],
      [0, 0, true, true, 1]
    ]) {
      Object.assign(reproduction.runs.conflict, { exit: conflictExit, detected: conflictDetected });
      Object.assign(reproduction.runs.control, { exit: controlExit, detected: controlDetected });
      write('.hve-walkthrough/07.json', JSON.stringify(reproduction));
      questCheck(7, status ? /must both exit 0 and discriminate the conflict/ : /Quest 07 receipt shape passed/,
        status, runtimeScripts);
    }
    const delivery = runtimeReceipts[12];
    delivery.gates.runtime = reported;
    delivery.runs = {
      red: { command: 'node --test tests/new.test.cjs', exit: 1 },
      green: { command: 'node --test tests/new.test.cjs', exit: 0 },
      regression: { command: 'node --test tests/baseline.test.cjs', exit: 0 }
    };
    for (const [red, green, regression, status] of [
      [1, 0, 0, 0], [0, 0, 0, 1], [1, 1, 0, 1], [1, 0, 1, 1]
    ]) {
      delivery.runs.red.exit = red;
      delivery.runs.green.exit = green;
      delivery.runs.regression.exit = regression;
      write('.hve-walkthrough/12.json', JSON.stringify(delivery));
      questCheck(12, status ? /failing then passing run of one test command and a passing preserved check/ :
        /Quest 12 receipt shape passed/, status, runtimeScripts);
    }
    delivery.runs.regression.exit = 0;
    delivery.runs.green.command = 'node --test tests/other.test.cjs';
    write('.hve-walkthrough/12.json', JSON.stringify(delivery));
    questCheck(12, /failing then passing run of one test command/, 1, runtimeScripts);
    fs.rmSync(path.join(out, '.hve-walkthrough'), { recursive: true });
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});

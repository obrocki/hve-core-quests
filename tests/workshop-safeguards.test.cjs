'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { evaluationBlock } = require('../scripts/eval-preflight.cjs');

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
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});

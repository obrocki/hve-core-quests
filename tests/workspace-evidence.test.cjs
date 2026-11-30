'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const test = require('node:test');
const { checkWorkspace } = require('../evals/generated-playground/workspace.cjs');
const { outcomes } = require('../evals/generated-playground/behavior.cjs');
const { sha256 } = require('../evals/generated-playground/local-files.cjs');

function setup(t) {
  const root = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'hve-workspace-control-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^GIT_/i.test(key)));
  const git = (...args) => {
    const result = spawnSync('git', ['-C', root, '-c', 'user.name=Local Control',
      '-c', 'user.email=control@example.invalid', '-c', 'commit.gpgSign=false',
      '-c', `core.hooksPath=${path.join(root, '.no-hooks')}`, ...args],
    { encoding: 'utf8', env, windowsHide: true });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  const write = (file, value = 'Non-model local control.\n') => {
    const target = path.join(root, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, value);
  };
  const commit = () => {
    git('add', '--all');
    git('commit', '--quiet', '-m', 'Local evidence control');
    return git('rev-parse', 'HEAD');
  };
  git('init', '--quiet');
  write('README.md');
  write('app/web/index.html');
  write('app/logic/control.js');
  write('tests/control.test.cjs');
  const baseline = commit();
  const quest = id => {
    for (const ext of ['md', 'json']) write(`.hve-walkthrough/${id}.${ext}`);
  };
  return { root, git, write, commit, quest, baseline };
}

test('an unchanged workspace is a negative control, not completion or a successful submission', t => {
  const f = setup(t);
  const pins = { baseline: f.baseline, previous: f.baseline, head: f.baseline };
  assert.deepEqual(checkWorkspace(f.root, '01', pins),
    { status: 'fail', code: 'unchanged-workspace-negative-control' });
  assert.equal(checkWorkspace(f.root, '01').code, 'workspace-pins-required');
  f.quest('01');
  const artifact = 'A local documentation control artifact.';
  f.write('.hve-walkthrough/01.md', artifact);
  f.write('.hve-walkthrough/01.json', JSON.stringify({
    schemaVersion: 1, quest: 1, previousQuest: null, artifact: 'ready', artifactSha256: sha256(artifact),
    limits: ['Only artifact shape is established.'],
    gates: Object.fromEntries(['native', 'human', 'runtime'].map(key => [key, { status: 'not-run', references: [] }])),
    outcomes: Object.fromEntries(outcomes['01'].map(key => [key,
      { finding: 'A local source-grounded control finding.', sources: [{ path: 'app/web/index.html', line: 1 }] }]))
  }));
  const head = f.commit();
  assert.equal(checkWorkspace(f.root, '01', { ...pins, head }).status, 'pass');
  const result = spawnSync(process.execPath, [
    path.resolve(__dirname, '..', 'evals', 'generated-playground', 'live-lane.cjs'), 'grade',
    '--provider', 'openai', '--attested-provider', 'openai', '--quest', '01', '--workspace', f.root,
    '--baseline', f.baseline, '--previous', head, '--head', head
  ], { encoding: 'utf8', windowsHide: true });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  const record = JSON.parse(result.stdout);
  assert.equal(record.artifact, 'pass');
  assert.equal(record.workspace.code, 'unchanged-workspace-negative-control');
  assert.equal(record.nativeWorkflow.status, 'not-run');
  assert.equal(record.completion, 'not-established');
  f.quest('02');
  const second = f.commit();
  assert.equal(checkWorkspace(f.root, '02', { ...pins, previous: head, head: second }).status, 'pass');
  assert.equal(checkWorkspace(f.root, '02', { ...pins, head: second }).code,
    'quest-history-not-linear-or-pins-rewritten');
});

test('quest scope rejects protected, future and application edits in a planning turn', async t => {
  for (const file of ['quests/01-control/README.md', '.hve-walkthrough/02.md', 'app/logic/control.js',
    'tests/control.test.cjs']) {
    await t.test(file, t => {
      const f = setup(t);
      f.quest('01');
      f.write(file, 'An out-of-scope control change.\n');
      const head = f.commit();
      assert.equal(checkWorkspace(f.root, '01', { baseline: f.baseline, previous: f.baseline, head }).code,
        'quest-diff-outside-approved-scope');
    });
  }
});

test('pins reject replacement commits, dirty work and remote-bearing workspaces', t => {
  const f = setup(t);
  f.quest('01');
  const head = f.commit();
  const pins = { baseline: f.baseline, previous: f.baseline, head };
  const tree = f.git('rev-parse', 'HEAD^{tree}');
  const replacement = f.git('commit-tree', tree, '-p', f.baseline, '-m', 'Rewritten local control');
  f.git('update-ref', 'HEAD', replacement, head);
  assert.equal(checkWorkspace(f.root, '01', pins).code, 'head-pin-mismatch-history-may-be-rewritten');
  f.git('update-ref', 'HEAD', head, replacement);
  f.write('extra-control.md');
  assert.equal(checkWorkspace(f.root, '01', pins).code, 'workspace-has-uncommitted-changes');
  fs.unlinkSync(path.join(f.root, 'extra-control.md'));
  f.git('remote', 'add', 'control', 'https://example.invalid/never-contacted');
  assert.equal(checkWorkspace(f.root, '01', pins).code, 'workspace-has-remotes');
});

test('quest 12 requires its own application change, not artifact-only work or source deletion', t => {
  const f = setup(t);
  let previous = f.baseline;
  for (let number = 1; number < 12; number++) {
    f.quest(String(number).padStart(2, '0'));
    previous = f.commit();
  }
  f.quest('12');
  const artifactOnly = f.commit();
  const pins = { baseline: f.baseline, previous, head: artifactOnly };
  assert.equal(checkWorkspace(f.root, '12', pins).code, 'implementation-application-change-missing');
  const tree = f.git('rev-parse', 'HEAD^{tree}');
  f.write('app/logic/control.js', 'A scoped implementation control.\n');
  f.git('add', '--all');
  const changedTree = f.git('write-tree');
  const head = f.git('commit-tree', changedTree, '-p', previous, '-m', 'Application control');
  f.git('update-ref', 'HEAD', head, artifactOnly);
  assert.equal(checkWorkspace(f.root, '12', { ...pins, head }).status, 'pass');
  f.git('read-tree', tree);
  fs.unlinkSync(path.join(f.root, 'app/logic/control.js'));
  f.git('add', '--all');
  const deletedTree = f.git('write-tree');
  const deletedHead = f.git('commit-tree', deletedTree, '-p', previous, '-m', 'Deletion control');
  f.git('update-ref', 'HEAD', deletedHead, head);
  assert.equal(checkWorkspace(f.root, '12', { ...pins, head: deletedHead }).code,
    'implementation-application-change-missing');
});

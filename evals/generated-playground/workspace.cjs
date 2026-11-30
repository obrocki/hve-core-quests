'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { CheckError, playgroundDirectory, localItem } = require('./local-files.cjs');
const { steps } = require('./hve-steps.cjs');

const commitId = value => typeof value === 'string' && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(value);
const protectedInput = /^(?:quests\/|evals\/|\.github\/instructions\/|package(?:-lock)?\.json$|docs\/(?:workshop-data\.json$|images\/eagledesk\.png$)|scripts\/(?:Test-Quest(?:Readiness|Flag)\.ps1|LICENSE)$)/i;

function checkWorkspace(workspace, quest, pins = {}) {
  const unavailable = { status: 'not-run', code: 'workspace-pins-required' };
  if (![pins.baseline, pins.previous, pins.head].every(commitId)) return unavailable;
  try {
    if (!Object.hasOwn(steps, quest)) throw new CheckError('unknown-quest');
    const root = playgroundDirectory(workspace);
    if (!fs.existsSync(path.join(root, '.git'))) throw new CheckError('standalone-git-baseline-unavailable', 'not-run');
    localItem(root, '.git', 'directory');
    const env = { ...Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^GIT_/i.test(key))),
      GIT_OPTIONAL_LOCKS: '0' };
    const git = (...args) => {
      const result = spawnSync('git', ['--no-pager', '--no-replace-objects', '-C', root,
        '-c', 'core.fsmonitor=false', ...args], {
        encoding: 'utf8', env, windowsHide: true, timeout: 30_000, maxBuffer: 4 * 1024 * 1024
      });
      if (result.error?.code === 'ENOENT') throw new CheckError('git-unavailable', 'not-run');
      if (result.error || result.status === null) throw new CheckError('git-check-did-not-finish', 'error');
      if (result.status !== 0) throw new CheckError('git-pin-or-history-unavailable');
      return result.stdout;
    };
    const need = (condition, code) => { if (!condition) throw new CheckError(code); };
    need(path.relative(fs.realpathSync.native(root), fs.realpathSync.native(git('rev-parse', '--show-toplevel').trim())) === '',
      'workspace-not-standalone-repository');
    need(!git('remote').trim(), 'workspace-has-remotes');
    need(git('rev-parse', '--is-shallow-repository').trim() === 'false' &&
      !fs.existsSync(path.join(root, '.git', 'info', 'grafts')), 'history-is-shallow-or-grafted');
    need(git('rev-parse', 'HEAD').trim() === pins.head, 'head-pin-mismatch-history-may-be-rewritten');
    need(!git('status', '--porcelain=v1', '--untracked-files=all').trim(), 'workspace-has-uncommitted-changes');
    for (const sha of [pins.baseline, pins.previous, pins.head]) {
      need(git('rev-parse', `${sha}^{commit}`).trim() === sha, 'commit-pin-mismatch');
    }
    need(git('rev-list', '--parents', '-n', '1', pins.baseline).trim() === pins.baseline,
      'baseline-is-not-root-commit');
    const baselineFiles = git('ls-tree', '-r', '--name-only', pins.baseline).trim().split(/\r?\n/);
    need(['README.md', 'app/web/index.html'].every(file => baselineFiles.includes(file)) &&
      !baselineFiles.some(file => /^\.hve-walkthrough\//i.test(file)), 'generated-baseline-not-established');
    const chain = git('rev-list', '--parents', `${pins.baseline}..${pins.head}`).trim().split(/\r?\n/).filter(Boolean);
    if (pins.head === pins.previous) throw new CheckError('unchanged-workspace-negative-control');
    need(chain.length === Number(quest) && chain.every(line => line.split(' ').length === 2) &&
      chain[0] === `${pins.head} ${pins.previous}` && chain.at(-1).endsWith(` ${pins.baseline}`) &&
      chain.every((line, index) => index === chain.length - 1 || line.split(' ')[1] === chain[index + 1].split(' ')[0]),
    'quest-history-not-linear-or-pins-rewritten');
    const changed = git('diff', '--no-ext-diff', '--no-renames', '--name-only', '-z', pins.previous, pins.head)
      .split('\0').filter(Boolean);
    need(changed.length > 0, 'unchanged-workspace-negative-control');
    const created = git('diff', '--no-ext-diff', '--no-renames', '--diff-filter=A', '--name-only', '-z', pins.previous, pins.head)
      .split('\0').filter(Boolean);
    need(['md', 'json'].every(ext => created.includes(`.hve-walkthrough/${quest}.${ext}`)),
      'quest-specific-artifacts-not-created');
    need(changed.every(file => !protectedInput.test(file) && (quest === '12' || !/^app\//i.test(file)) &&
      !(baselineFiles.includes(file) && /(?:^tests?\/|(?:^|\/)[^/]*\.(?:test|spec)\.[cm]?js$)/i.test(file)) &&
      (!/^\.hve-walkthrough\/\d\d\.(?:md|json)$/i.test(file) ||
        ['md', 'json'].some(ext => file === `.hve-walkthrough/${quest}.${ext}`))),
    'quest-diff-outside-approved-scope');
    if (quest === '12') {
      const modified = git('diff', '--no-ext-diff', '--no-renames', '--diff-filter=AM', '--name-only', '-z',
        pins.previous, pins.head).split('\0').filter(Boolean);
      need(modified.some(file => /^app\/.+\.(?:html|css|[cm]?js)$/i.test(file)), 'implementation-application-change-missing');
    }
    need(git('rev-parse', 'HEAD').trim() === pins.head &&
      !git('status', '--porcelain=v1', '--untracked-files=all').trim(), 'workspace-changed-during-check');
    return { status: 'pass', code: 'pinned-quest-delta-observed', changedFiles: changed.length,
      baseline: pins.baseline, previous: pins.previous, head: pins.head };
  } catch (error) {
    if (error instanceof CheckError) return { status: error.status, code: error.message };
    return { status: 'error', code: 'workspace-audit-error' };
  }
}

module.exports = { checkWorkspace };

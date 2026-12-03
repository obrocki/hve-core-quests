'use strict';

// Writes the packaged HVE Core run contract into a synthetic, data-free scaffold.
const fs = require('node:fs');
const path = require('node:path');
const { plugin, steps, anchorIds, questAnchors, testIds } = require('../../evals/generated-playground/hve-steps.cjs');
const { outcomes } = require('../../evals/generated-playground/behavior.cjs');

const anchorFiles = {
  'ui-entry': 'app/web/index.html',
  'ui-lookup': 'app/web/hve-ui.js',
  'ui-hold': 'app/web/hve-ui.js',
  'ui-status': 'app/web/hve-ui.js',
  'logic-lookup': 'app/logic/hve-logic.js',
  'logic-hold': 'app/logic/hve-logic.js',
  'logic-expiry': 'app/logic/hve-logic.js',
  'data-store': 'app/store/hve-store.js',
  'conflict-replay': 'app/logic/hve-conflict.js',
  'conflict-control': 'app/logic/hve-conflict.js',
  ...Object.fromEntries(['tests-focused', 'legacy-specimens', 'optional-topology', 'trust-boundary', 'feature-claims',
    'dependency-notes', 'system-notes', 'persona-cards', 'backlog'].map(id => [id, 'app/notes/hve-anchors.md']))
};

const anchorLine = (file, id) => file.endsWith('.html') || file.endsWith('.md')
  ? `<!-- HVE-ANCHOR: ${id} -->` : `// HVE-ANCHOR: ${id}`;

function manifest(root) {
  const directories = fs.readdirSync(path.join(root, 'quests')).filter(name => /^\d{2}-/.test(name)).sort();
  return {
    schemaVersion: 1,
    hveCore: plugin.version,
    anchors: anchorIds.map(id => ({ id, file: anchorFiles[id] })),
    quests: Object.keys(steps).sort().map((id, index) => ({
      quest: index + 1,
      directory: `quests/${directories[index]}`,
      start: `HVE-QUEST ${id}`,
      hve: steps[id].required,
      conditional: steps[id].conditional ?? [],
      anchors: questAnchors[id],
      artifact: `.hve-walkthrough/${id}.md`,
      receipt: `.hve-walkthrough/${id}.json`,
      outcomes: outcomes[id]
    }))
  };
}

// Appends anchors, brief footers, test ids and the manifest after a scaffold's quest directories exist.
function applyRunContract(root) {
  const append = (rel, text) => {
    const file = path.join(root, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
    fs.writeFileSync(file, `${before}${before && !before.endsWith('\n') ? '\n' : ''}${text}\n`);
  };
  for (const id of anchorIds) {
    const file = anchorFiles[id];
    append(file, `${anchorLine(file, id)}${file.endsWith('.js') ? `\nvoid '${id}';` : ''}`);
  }
  append('app/web/hve-ui.js', `const testIds = [${testIds.map(id => `'${id}'`).join(', ')}]; // data-testid values`);
  const data = manifest(root);
  for (const quest of data.quests) {
    append(`${quest.directory}/README.md`,
      `\n## Run with HVE Core\n\n${quest.start}\n\n${quest.anchors.map(id => `\`${id}\``).join(', ')}`);
  }
  fs.writeFileSync(path.join(root, 'quests', 'quests.json'), JSON.stringify(data, null, 2));
  return data;
}

module.exports = { anchorFiles, applyRunContract, manifest };

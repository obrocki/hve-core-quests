'use strict';

const plugin = { name: 'hve-core', version: '3.2.2' };
const steps = {
  '01': { required: ['skill:documentation'] },
  '02': { required: ['skill:rpi-research'] },
  '03': { required: ['agent:dt-coach', 'skill:ux-artifacts'] },
  '04': { required: ['agent:brd-builder', 'agent:prd-builder'] },
  '05': { required: ['skill:functional-planner'] },
  '06': { required: ['agent:system-architecture-reviewer', 'skill:adr-author'] },
  '07': { required: ['skill:root-cause-analysis'] },
  '08': { required: ['skill:security-planning'] },
  '09': { required: ['agent:sssc-planner'] },
  '10': { required: ['skill:accessibility', 'agent:privacy-planner'] },
  '11': { required: ['agent:rai-planner'], conditional: ['agent:experiment-designer'] },
  '12': { required: ['skill:rpi-research', 'skill:rpi-plan', 'skill:rpi-implement', 'skill:rpi-review'] }
};

// The packaged run map: SKILL.md and Test-QuestReadiness.ps1 must agree with these values.
const anchorIds = [
  'ui-entry', 'ui-lookup', 'ui-hold', 'ui-status', 'logic-lookup', 'logic-hold', 'logic-expiry', 'data-store',
  'conflict-replay', 'conflict-control', 'tests-focused', 'legacy-specimens', 'optional-topology',
  'trust-boundary', 'feature-claims', 'dependency-notes', 'system-notes', 'persona-cards', 'backlog'
];
const questAnchors = {
  '01': ['ui-entry', 'optional-topology'],
  '02': ['ui-lookup', 'logic-lookup', 'data-store', 'ui-hold', 'logic-hold'],
  '03': ['persona-cards', 'system-notes'],
  '04': ['system-notes', 'backlog'],
  '05': ['backlog'],
  '06': ['legacy-specimens', 'optional-topology', 'data-store'],
  '07': ['conflict-replay', 'conflict-control', 'logic-expiry'],
  '08': ['trust-boundary', 'data-store'],
  '09': ['dependency-notes'],
  '10': ['ui-status', 'ui-hold', 'data-store'],
  '11': ['feature-claims'],
  '12': ['tests-focused', 'logic-hold', 'conflict-control']
};
const testIds = [
  'flight-lookup-query', 'flight-lookup-submit', 'flight-results', 'flight-row', 'seat-hold-submit', 'hold-status',
  'clock-advance', 'data-reset', 'conflict-replay', 'conflict-control', 'conflict-result', 'status-bar'
];

const models = {
  google: [['gemini-4-neon', 'xhigh', 'long_context'], ['gemini-4-carbon', 'medium']],
  anthropic: [['claude-opus-5.5', 'max', 'long_context'], ['claude-sonnet-5.5', 'medium']],
  openai: [['gpt-6.2-sol', 'max', 'long_context'], ['gpt-6.1-terra', 'medium']],
  microsoft: [['mai-code-2', 'max', 'default'], ['mai-code-2-flash', 'medium']],
  fusion: [['auto', 'unspecified', 'unspecified', 'hydrafusion-max'], ['auto', 'medium', 'unspecified', 'Balance']]
};

function profile(provider) {
  if (!Object.hasOwn(models, provider)) return null;
  const setting = ([model, effort, context = 'unspecified', tier]) => ({
    model, effort, context, route: 'unspecified', ...(tier && { tier })
  });
  const [generation, questAgent] = models[provider].map(setting);
  const unobserved = { model: 'unobserved', effort: 'unobserved', context: 'unobserved', route: 'unobserved' };
  return {
    requested: { generation, questAgent },
    observed: { generation: unobserved, questAgent: unobserved }
  };
}

module.exports = { plugin, steps, profile, anchorIds, questAnchors, testIds };

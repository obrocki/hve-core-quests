'use strict';

const { compositionReceipt, compositionChecks, questIds } = require('./composition.cjs');
const { checkBehavior } = require('./behavior.cjs');

async function runVally([kind, check]) {
  if (kind === 'native') {
    const { nativeVally } = require('./live-lane.cjs');
    console.log(JSON.stringify(nativeVally(check, process.env)));
    return;
  }
  let result;
  if (kind === 'composition') {
    const receipt = await compositionReceipt(process.env.HVE_QUEST_PLAYGROUND, [check], { chromium: process.env.HVE_QUEST_CHROMIUM });
    result = { ...receipt.results[0], packIdentity: receipt.packIdentity };
  } else {
    result = kind === 'behavior' ? checkBehavior(process.env.EVALUATE_WORKSPACE, check)
      : { status: 'error', evidence: 'Unknown grader category.' };
  }
  const passed = result.status === 'pass';
  console.log(JSON.stringify({
    name: 'program', kind: 'code', status: ['pass', 'fail'].includes(result.status) ? 'success' : 'error',
    score: Number(passed), passed, evidence: result.evidence, metadata: result
  }));
}

async function main([kind, argument, ...rest]) {
  if (!['composition', 'evidence'].includes(kind) || rest.length) {
    console.error('Expected composition or evidence, followed by an optional absolute playground path.');
    process.exitCode = 2;
    return;
  }
  const root = argument ?? process.env.HVE_QUEST_PLAYGROUND;
  const output = kind === 'composition'
    ? await compositionReceipt(root, compositionChecks, { chromium: process.env.HVE_QUEST_CHROMIUM })
    : questIds.map(quest => checkBehavior(root, quest));
  console.log(JSON.stringify(output, null, 2));
  const results = kind === 'composition' ? output.results : output;
  process.exitCode = results.some(result => ['error', 'not-run', 'not-testable'].includes(result.status)) ? 2
    : results.some(result => result.status === 'fail') ? 1 : 0;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args[0] === 'grade') void runVally(args.slice(1));
  else void main(args);
}

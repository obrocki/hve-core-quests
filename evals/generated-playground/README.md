# Generated playground author checks

These checks are outside the four-file customer pack and are not prerequisites for [local workshop generation](../../.github/skills/legacy-quest-formula/SKILL.md#safety-gate). The specs contain procedures and evidence contracts, not playground files or examples. Neither these checks nor the operator's workshop confirmation independently establishes model eligibility, enables live evaluation or grants a separate use of workshop material.

## Offline composition

Use Node.js 22.14+, the repository's locked dev tools, and PowerShell 7. Only inspect a separately created local output that is already eligible for local review. No generated npm scripts are executed.

The author baseline pins `@microsoft/vally` and `@microsoft/vally-cli` to **0.20.0** and `playwright-core` to **1.65.1** in the lockfile. `npm ci` restores those declared tools; do not substitute the unrelated `vally` package or silently download a browser. Missing Vally means static lint/program-adapter checks are `not-run` with that prerequisite named, not a generated-app failure. Missing `pwsh` leaves packaged readiness/discovery `not-testable` with `PowerShell 7 is unavailable`; missing explicit Chromium leaves startup `not-run`. Keep those precise author-check statuses rather than converting transport errors to failed learner quests. Record actual tool versions and explicit browser availability at each author run.

```powershell
npm ci
npm run eval:lint
npm run eval:composition -- 'C:\path\to\eligible-local-output'
```

`HVE_QUEST_PLAYGROUND` can supply the same absolute path. Each of the [eleven composition cases](composition.eval.yaml) reports its own `pass`, `fail`, `not-run`, `not-testable`, or `error` status. Exit `0` means all passed, `1` means evidence failed, and `2` means at least one result is unavailable, skipped, or could not be checked. An unresolved case is never a pass. For a Vally program grader, read its `metadata.status`; Vally 0.20.0 transports `not-run` as a grader error because it has no program-grade skip field.

### Pack identity receipt

`npm run eval:composition` prints one JSON object: `packIdentity` and the eleven `results`. Each Vally composition grader also adds `packIdentity` to its `metadata`. The identity is computed at run time and stored only in that output, never in the pack:

| Field | Content |
|---|---|
| `algorithm` | `sha256`. |
| `files` | One SHA-256 digest of the bytes on disk for each of the four pack files: `LICENSE`, `SKILL.md`, `scripts/Test-QuestFlag.ps1` and `scripts/Test-QuestReadiness.ps1`. An unreadable file is `null`. |
| `evaluatorRevision` | `commit`: the author checkout's full `HEAD`, or `null` if Git is unavailable. `worktree`: `clean`, `modified` (any tracked or untracked change) or `unavailable`. |

Git reads the author checkout independently of any inherited `GIT_*` settings. The CLI captures identity before the batch and compares it again at the end; Vally does the same around each composition grader. If the snapshots differ, the receipt retains the starting identity but reports every check in that receipt as `not-testable`. Rerun from a stable checkout: matching snapshots are not a lock against transient edits.

A changed `SKILL.md` changes its digest even when both checkers are unchanged. The packaged-copy check still compares exactly the three copied assets, and the origin inventory fields are unchanged. Digests describe bytes as checked out, so Git line-ending conversion can produce different digests for the same commit on different machines; compare receipts from the same checkout settings or use the commit. A `modified` worktree means the commit alone does not identify the evaluator. The receipt identifies the pack the author evaluator compared against at that time. It is not a signature, does not prove which pack generated an earlier output, and must not be backfilled into an output's origin record.

The checks cover packaged readiness, exact checker and license copies, all twelve nonempty quest briefs, PNG chunk framing and checksums, the unstaged procedural eval, a connected local three-source path, offline startup, offline interactions, dependency evidence, all twelve clue/flag checks plus a negative control, and declared origin-scope coverage. The static wiring grader traces relative imports, classic-script globals (including top-level IIFE browser-global aliases), and explicit data arguments passed to an application factory. It does not prove the app uses the supplied data at runtime. The inventory check accepts the three known model channel categories or the literal `unobserved`, reports how many declarations are `unobserved`, and rejects JSON `null`, omitted, mismatched or other values for model entries. It cannot verify content origin, eligibility or distribution rights. PNG container evidence does not verify the actual screenshot.

Dependency grading reports license, integrity (including SHA-1-only entries), and package-identity gaps separately. It accepts recognized open-license declarations and well-formed SHA-2 digests in the npm lock. The author lock can corroborate a missing license only when the package location/name, exact version, HTTPS source and a SHA-2 digest match, with no digest conflict. SHA-1-only entries remain `not-testable` for dependency evidence regardless of another lockfile or the README status. The generated README must use a standalone `Dependency integrity: not established` line. That result does not invalidate separate frontend or quest checks. Unsupported ecosystems and vendored assets require separate review. A pass does not verify archive bytes or asset licenses; no package is installed or fetched by the checker.

For the browser case only, set `HVE_QUEST_CHROMIUM` to an absolute path to a trusted local Chromium-compatible executable. Use a disposable, network-isolated environment to open the program. Without a browser, or if the resource preflight prevents opening the page, the case is `not-run`. A missing static tier chain does not make startup fail. A fresh offline browser context loads the real `file:` URL, observes visible startup and loaded local scripts, and checks that Tab reaches a visible focus target without observed page, console or request errors. This does not exercise lookup, holds, expiry or conflict controls or establish accessibility conformance; the separate `offline-interactions` case does.

**Functional behavior through the stable interaction contract.** The formula now requires every generated frontend to expose the packaged [frontend test ids](../../.github/skills/legacy-quest-formula/SKILL.md#frontend-test-ids), and the packaged readiness checker rejects an output that lacks one. With the same browser setting, `offline-interactions` follows the packaged observation sequence in a fresh offline context: reset (`hold-status` `none`, `conflict-result` `idle`), lookup shows a `flight-row`, selecting it and holding sets `held`, `clock-advance` sets `expired`, reset returns to `none`, `conflict-replay` sets `conflict` and `conflict-control` sets `serialized`. A missing handle, an unchanged state after an action, a page or console error or a denied request fails the case. It observes UI state only: it does not inspect stored data, prove the state comes from the logic and storage tiers, or replace the human or local-tool observation required by [Checkpoint 4](../../.github/skills/legacy-quest-formula/SKILL.md#checkpoint-4-static-validation-and-offline-observation).

These interaction expectations describe the generated baseline, not a post-Quest-12 requirement to retain the defect. After a repair, assess the changed invariant and preserved behavior using the quest's targeted and regression checks; do not fake a conflict to pass the baseline composition probe. The formula's [minimum-system and walkthrough-support requirements](../../.github/skills/legacy-quest-formula/SKILL.md#minimum-executable-system) additionally require substantive domain behavior, diagnostic/test seams and evidence for all twelve quests. Neither composition nor packaged readiness checks their full semantic sufficiency. Review `docs/walkthrough-support.md` locally against the actual source and observations; its presence or twelve rows is not a quality verdict.

## Walkthrough contract

The [behavioral spec](behavioral.eval.yaml) defines one continuous 12-turn walkthrough, starting with Documentation. The formula supplies no path to stage generated material in a model evaluation. The spec only allows the mock executor and configures no model. A model selector would not verify the effective provider, route or fallback.

Each quest has turn-scoped diff checks for newly written Markdown and JSON and for protected inputs remaining unchanged, plus a check on the artifact digest, predecessor and cited line locations. Only Quest 12 may change application source, and it must do so in its own turn. Quest 07 requires both conflict/control exits to be 0 with detection true/false; Quest 12 requires nonzero red, zero green for the same command, and zero preservation exit. Q07's pair must be freshly observed within its attempt on the same pinned pre-fix predecessor, not copied from Q04 or another historical run. Both the bundled checker and author grader reject failed diagnostic exits, but neither independently attests freshness. Gate claims must refer to a nonempty local file with a matching digest. A digest detects stale file references, not fabrication. These are checks on observable files and structured claims, not proof that a reported command, approval or HVE tool invocation happened. Native invocation, human decisions and runtime observation each remain `not-testable` by the artifact grader; semantic quality remains `uncalibrated`.

The formula's [native pause/resume contract](../../.github/skills/legacy-quest-formula/SKILL.md#native-pause-and-resume) preserves the actual question, entitled role, evidence, exact quest-owned files/effects, fallback and resume point. Q04 native creation needs paired canonical documents and state, not state-only redirects. Persona hypotheses, unsigned requirements and tracker-neutral ranking remain the local defaults; the formula's explicit teaching opt-ins do not enable tracker calls or a model executor in this author lane. A deterministic/no-AI recommendation is scoped artifact work, not completed RAI or an authorized, designed or executed experiment.

Baseline tests remain unchanged: Quest 12 adds a targeted test file rather than rewriting the original checks. Preserve earlier source citations and evidence at their pinned quest commits; later edits do not authorize repairing old receipts. The generation-only restriction on feeding outputs back to a model is separate from eligible native HVE teaching, which necessarily consumes scoped exercise evidence and uses model inference. This workbench still enables no live model evaluation.

To inspect already collected local receipts without a Vally executor, use the same absolute path (or `HVE_QUEST_PLAYGROUND`) with `npm run eval:evidence -- 'C:\path\to\eligible-local-output'`. This reads `.hve-walkthrough/01.md` and `01.json` through `12.md` and `12.json`, never runs commands from receipts, and cannot verify turn chronology.

For separately collected quest commit evidence, `live:grade` additionally runs the [read-only workspace audit](workspace.cjs) when the operator supplies full baseline/previous/head pins. An unchanged-workspace control must fail even if existing receipts pass their quest-specific shape checks. The audit is independent of those receipts and native invocation evidence; it does not run or certify the quest. Pins must be held outside learner control before the work. Root-baseline checks only establish minimum generated entry files and absence of prewritten quest receipts; composition/runtime checks remain separate. Unknown pins, uncommitted work, protected-path changes, missing per-quest artifacts, skipped/merged history and rewritten pinned heads are not handoff passes.

The Vally program graders resolve the trusted author checker from the absolute `HVE_QUEST_AUTHOR_CHECKER` path to `program.cjs` in the separate author checkout. Composition reads `HVE_QUEST_PLAYGROUND`; behavior reads the Vally-provided workspace. Nothing is mounted by these specs. Turn-scoped assertions require captured per-turn diffs from a disposable workspace; a final diff or a plausible response is not equivalent.

`npm test` (or `npm run test:generated` for just this suite) uses temporary, data-free positive and negative evidence. The installed Vally `MockExecutor` runs without a model but does not provide turn-completion callbacks. The behavioral test supplies stable callbacks for local test writes, so Vally captures and grades the actual resulting Git diffs; the stock mock CLI is not a substitute for this test. A passing mock proves only the grader and fixture contract. A planner probe confirms that a non-mock selection is skipped before backend or executor work. Set `HVE_QUEST_TEST_CHROMIUM` to a local browser executable to also test offline startup on a disposable static page.

`npm run eval:lint` names all three specs separately because Vally 0.20.0 directory discovery misses the canonical `.eval.yaml` filenames and its lint command accepts only the last `--eval-spec`. Run the installed HVE Core `vally-tests` `Lint-VallyTestSafety.ps1` against both canonical specs when changing stimuli. The probes also check NFC normalization and SHA-256 dedupe across all specs.

## Requested family profiles

The [HVE coverage matrix and operator runbook](hve-live-lane.md) map the twelve quests to HVE Core 3.2.2 and document the separate offline native-trace grader. No live executor is enabled.

This is assignment metadata, not executable provider configuration, an effective routing record, or authorization. The same local tooling applies to every family.

| Family | Requested generation profile | Requested test profile |
|---|---|---|
| Google | `gemini-4-neon`, `xhigh` (highest offered), `long_context` | `gemini-4-carbon`, medium |
| Anthropic | `claude-opus-5.5`, max, `long_context` | `claude-sonnet-5.5`, medium |
| OpenAI | `gpt-6.2-sol`, max, `long_context` | `gpt-6.1-terra`, medium |
| Microsoft | `mai-code-2`, max, default context (no long selector offered) | `mai-code-2-flash`, medium |
| Copilot Fusion | Auto (`hydrafusion-max` requested); effective model, tier and context not exposed | Auto Balance, medium requested; exact tier ID and route unverified |

No playground was generated and no live quest ran under any profile. Vally's model, reasoning-effort and executor selectors do not establish actual provider, fallback, entitlement or context size. Do not substitute a different route or interpret mock results as live scores.

## Supplied evidence and unresolved evaluation

Each result below belongs to its own reported activity, prompt, revision and denominator. These are attributed historical reports, not independently reproduced here. They are not pooled into a consistency, repeatability or pass rate, and they do not show that composition or native work never ran elsewhere.

| Reported activity | Reported result | Denominator and limits |
|---|---|---|
| Earlier generated examples (improvement assignment) | Two outputs returned **7/10 composition checks**; three deliberately stopped at the safety gate. | Five examples. The 7/10 aggregate does not identify which individual checks passed. |
| Manual Astra Quest 12 author run | RED 36 PASS/21 FAIL, GREEN 57/0, `npm test` 4/4, ten offline file requests and zero network requests. | One quest on one output. Vally was not run; human/assistive-technology review was missing. |
| Kestrel Quest 12 | Partial: conflict replay forbidden, local Vally unavailable and governance decisions open. | One quest on one output. |

Earlier sessions also reported clue discovery, SDK reply and grade counts without loaded HVE or file changes, and native-app deliverable briefs. Those are separate activities with their own denominators; they are not repeated or combined here.

A gate stop is `generation: stopped` with a reason, owner and next safe action; downstream checks are not-run, not a failed generation score. A post-write failure or unavailable required observation is incomplete generation, with the last checkpoint, repairs used and safe recovery condition. A failed check gets at most three repair attempts per checkpoint, each rerunning that checkpoint's full exit validation; gate stops and missing prerequisites are never retried. Neither a stop nor an incomplete run authorizes relaxing eligibility, isolation, source-use restrictions or approval.

The changes address known evidence and gate risks; they do not prove improved generation or learner outcomes. No current-head matched comparison, calibrated semantic outcome or integrated native-HVE end-to-end success is demonstrated. A new result needs a [release receipt](../../README.md#release-receipt) for its exact head and, for an evaluated output, its [pack identity](#pack-identity-receipt). Final independent grading remains pending. No live models, generated-source model evaluation, deployment or external publishing is part of these author checks.

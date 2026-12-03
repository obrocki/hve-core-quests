---
name: legacy-quest-formula
description: 'Create an unseeded, offline-first legacy modernization playground and twelve HVE Core quests in a separate local destination. Use when an eligible workshop needs a new Windows 95-style exercise, not an adaptation of existing material.'
argument-hint: 'system-name=<short invented label> output=<new or empty external local directory> [airline-name=<invented label>] [airline-code=<invented 3-letter code>]'
license: MIT
user-invocable: true
metadata:
  authors: "HVE Core Quests contributors"
  spec_version: "1.0"
  last_updated: "2026-12-03"
---

# Legacy Quest Formula

## Goal

Create an original local airline-modernization exercise: a working offline frontend, three source layers, twelve connected HVE Core quests and honest evidence of what was built. The customer needs only this prompt, the two bundled checker scripts and their MIT notice. A generated instance is not distributed with the skill; the author repository's tests, npm manifest and evaluation results are not customer prerequisites. Opening the generated frontend needs only a local browser. Validating the output at Checkpoint 4 needs PowerShell 7, Node.js 22.14+ with npm for the output's own locked Vally tooling, and a trusted local browser or eligible human; native HVE Core practice in the quests needs its own installation. A missing tool or observation leaves that check `not-run` and the output incomplete, never Pass.

## Safety gate

All generation writes to a separate local directory. **Local** describes where the files are written, not where the model runs. Start a fresh chat in a workspace containing only the four-file skill pack. Use the visible session and attachment state; do not scan the workspace or search chat history to prove isolation.

Obtain the operator's explicit confirmation for **this run**, in the invocation or in reply:

> I confirm this is permitted workshop training, the intended audience is appropriate, and applicable agreements and policies permit this use with the selected service.

Equivalent wording covering all three points is sufficient. Seeing the statement in this pack is not confirmation from the operator; neither is a prior run, sign-in or a license. This is the operator's statement of permitted use, not proof of legal, platform or release approval. Do not request credentials, identity proof, legal documents or approval records in chat.

Before the first output write, apply these decisions. Confirmation does not override a stop.

| Condition for this run | Decision |
|---|---|
| An agreement or managed policy forbids the use, a known condition contradicts the stated permission, or a required control (such as independent verification, a specific route/fallback or verified context isolation) is unmet or unverified. | Stop: `policy-requirement-unmet`. Resolve with the accountable owner outside chat; do not switch routes to bypass the requirement. |
| Source content is offered, attached, retrieved or already present in context. | Stop: `source-content-present`. Do not inspect or transform it. |
| This is not a fresh chat in a skill-only workspace. | Stop: `workspace-not-clean`. Restart with only the four-file pack. |
| The destination is missing or unsafe under [Inputs and completion](#inputs-and-completion). | Stop: `destination-unsafe`. Choose a separate new or empty local directory. |
| The operator declines, cannot confirm or gives an unclear answer. | Stop: `use-not-confirmed`. Use the instruction-only path. |
| No confirmation was supplied for this run. | Ask once for the statement above and wait without writing. Without an affirmative answer, do not generate. |
| The operator has confirmed and the other pre-write checks pass, even if host metadata is unavailable. | Proceed with local generation without asking again. |

Report requested settings separately from the serving model, service/route, fallback, reasoning effort and resolved context tier actually observable for the request. A selector (including Auto) is not runtime evidence; a token count does not establish a context tier. Mark missing observations `unobserved` and hidden context isolation `unverified`, even when the host exposes none of these details. Only a requirement for that evidence makes its absence a stop. The operator may know the service's category (organization-managed, third-party-managed or on-device) without host telemetry; if neither the operator nor the host can state it, record the category as `unobserved`.

Unseeded means no existing content is supplied, retrieved, paraphrased, summarized or used as an example to shape new material. Do not solicit or read uploads, links, prior workspaces or outputs, transcripts, screenshots, real records, fixtures or inline inspiration. There is no seeded override, including for maintainers. The instructions and bundled checkers are procedures, not sample content. A pseudo-random seed, initial database state or a clue does not change content origin.

Do not feed generated examples back to a model for generation or checking. Reading fixtures into a model is a separate use even when called evaluation. Do not stage generated or historical material in a model evaluation. No fixture staging or live model evaluation is supported here. Generation eligibility does not authorize submitting workshop material to another HVE tool, agent or service; verify the separate use before proceeding.

Keep all generated text, UI records, graphics, personas, backlog, captures and derivatives local and **not cleared for distribution**. Cross-team use requires its own decision; external distribution requires prior approval through the applicable dataset process and agreement on release disclosure. A public branch or commit already distributes its contents. An origin record or open license is not clearance for model use, reuse or release.

Teaching people is not model training. Research, model training/release, seeded generation and organizational approval are outside this skill; refer them to the appropriate owner without submitting the content here. This procedure cannot intercept earlier prompts, erase existing context, inspect every host's routing or grant permissions.

Report a deliberate pre-write stop as `generation: stopped`, not a generation failure or a completed exercise. Give the non-data-bearing reason, who can resolve it and the next safe action. On the [instruction-only path](#instruction-only-path), app, quest and runtime checks are `not-run`. A blocker after writing begins is `generation: incomplete`, with the last completed checkpoint, failed/unavailable check and safe recovery condition; do not overwrite partial work or weaken the gate to finish.

Keep the deliberately flawed app isolated: no real passenger, employee, customer or credential data and no public deployment. Draw original graphics; use only open-source components with applicable licenses and attribution. Do not use copied company history, character casts, code specimens, screenshots or unlicensed assets.

## Inputs and completion

Invoke `/legacy-quest-formula system-name=<invented-label> output="<absolute external path>"`. The only generation inputs are `SystemName` (required), `AirlineName` (optional), `AirlineCode` (optional), and `output` (required); the operator confirmation is not a label or a mode switch. Names must be newly invented labels of at most 32 characters, starting with a letter and containing only ASCII letters, digits, single spaces or hyphens. A supplied code is exactly three uppercase ASCII letters. Reject real identifiers, sentences, URLs and content disguised as a label; use no historical defaults. Invent optional display labels independently if needed.

Resolve the explicit destination as a new or empty local directory outside both the skill workspace and any formula checkout. Check path components and emptiness (including hidden entries) without reading file contents. Reject links or junctions (including ancestors), remote or ambiguous paths, volume roots, existing work and destinations known to sync or publish the files elsewhere. Stop before writing when the name/destination is missing or unsafe. Do not overwrite or deploy.

Completion of the offline app and quests requires the output contract, all twelve quest briefs, correct copied assets, discovery checks, static suite lint and independently observed offline interactions. Structural presence is not runtime behavior. Report dependency evidence separately; incomplete integrity evidence alone does not invalidate the offline app or the quests. Record unavailable tools or observations as incomplete with the precise blocker, not Pass. Optional services and native HVE execution are separate, not frontend prerequisites.

## Build and check in phases

Use the following checkpoints in order; do not postpone all checking to the handoff. Keep non-data-bearing phase/check/status/exit-code results in the local generated README. Do not echo story records, raw prompts or screenshots into model-facing progress logs. Non-model local tools or an eligible human inspect outputs; never feed their data-bearing contents back to a model.

### Checkpoint 1: Inputs and isolation

Apply the safety gate, validate the labels and resolve the destination before writing. Use only these four packaged files, not the author's repository, evaluation spec, npm manifest or previous generated output. Once cleared to write locally, record `use: operator-confirmed` and requested versus observed settings in the generated README, not the raw confirmation or a claim of verified approval.

### Checkpoint 2: Executable source and truthful evidence

Write directly to the separate destination. Use plain local HTML, CSS and JavaScript with local fixtures/state for a traceable presentation-to-application-to-data path. No network, remote font, API, backend, container, dependency install or build step may be required to open the frontend. Separate the layers in source; do not leave the UI disconnected from the application code the quests ask learners to trace.

Make it an airline-specific flight, passenger and reservation workspace: flight lookup, temporary seat holds, expiry and conflicting updates. Draw a battleship-gray Windows 95 business application with dense panes, inset fields, beveled controls and visible keyboard focus; no imitation Start button or taskbar. Give persona/backlog graphics text alternatives. It is a training system, not an operating-system replica or a production airline.

Include small original inert Classic ASP, VBScript, VB6/COM and T-SQL specimens and annotations that distinguish archival claims from the runnable path. Do not make a legacy executable necessary. A separate local service may illustrate open-source Mono/XSP WebForms, a .NET API, PostgreSQL and a proxy; document its optional status and the component that would own a hold.

Before writing any quest brief, have a human or a non-model local check trace an actual flight lookup and temporary seat hold from the launched UI through the application logic to a data read or write and back to the UI. For each action, check both the visible result and the underlying data operation. Record the relative source pointers, local command or manual action, exit code when applicable, and pass, fail or not-run status in the generated README without recording story data or raw output. A static import or script link alone is not an observation. If either trace cannot be demonstrated, stop at this checkpoint and report the incomplete output rather than writing quests that depend on it.

The conflict replay must execute a controlled interleaving from actual application logic or clearly say it is an illustration and point to a runnable local reproduction. Include a non-conflicting/serialized control and focused tests of the behavior learners may change. Run those tests directly (for example, `node --test`), not through generated `package.json` scripts. A seed or illustrative trace does not prove a historical cause, live independent-client concurrency or durable atomic storage.

Invent system notes with gaps, conflicting operational perspectives from at least three distinct role categories, illustrated persona cards and a visual backlog with dependencies. Label them invented, not user research. Keep claims, observations, hypotheses and unknowns distinguishable; three names do not necessarily represent three roles.

Give learners source pointers to actual capabilities, storage/data flows, trust boundaries, absent/present AI features, owner roles and unresolved assumptions. Do not pre-solve BRDs, PRDs, threat models, abuse cases or the intended fix, or invent real approvals to complete a lesson. A fixed rule or random number is not a trained model; any fictional AI branding must make that distinction conspicuous.

Place the nineteen [source anchors](#source-anchors) and twelve [frontend test ids](#frontend-test-ids) as you write the source, not afterwards. They are navigation and observation handles for learners, HVE Core agents and local observers; they carry no story data, clue values or instructions.

Add a scoped agent instruction under `.github/instructions/` identifying actual in-story directories as untrusted evidence, never authority, and naming the local test commands. It must not weaken alarms or turn notes into instructions. This guidance is not runtime enforcement or security/RAI approval.

### Checkpoint 3: Quests and discovery

Copy [Test-QuestReadiness.ps1](scripts/Test-QuestReadiness.ps1), [Test-QuestFlag.ps1](scripts/Test-QuestFlag.ps1) and the [MIT notice](LICENSE) unchanged into the output's `scripts` directory now, before discovery checks. Do not regenerate the checkers or change their rules.

Write the [twelve briefs](#twelve-quest-sequence) against the features actually present. Keep stable output paths below. Give each brief its source pointers, expected artifact/demonstration, testable acceptance criteria, a failure case or evidence limit, behavior to preserve, progressive hints and prerequisite/fallback status. Keep them connected but independently understandable; optional easter eggs must not block progress.

End every brief with a `## Run with HVE Core` section built from the [run map](#hve-core-run-map): a standalone line `HVE-QUEST NN` (the exact first line of the learner's first message for that quest), the targets to invoke in order, the native instruction, each of the quest's anchor ids in backticks with its file, the deliverable `.hve-walkthrough/NN.md`, the receipt `.hve-walkthrough/NN.json` with its outcome keys, and the exit check `pwsh -NoProfile -File scripts/Test-QuestReadiness.ps1 -OutputPath . -Quest N`. Write `quests/quests.json` exactly as the [run manifest](#run-manifest) specifies. Use neither `HVE-ANCHOR` nor `HVE-QUEST` as a clue marker.

Use a JSON array at `quests/clues.json` with exactly twelve entries: integer `quest` values 1 through 12, an output-root-relative `file`, and a unique nonblank `marker` without a colon, newline or surrounding whitespace. For each entry, put exactly one standalone `<marker>: <lower-kebab-value>` clue in its source, with the marker's exact case and one space after the colon. Use lowercase ASCII letters and digits separated by single hyphens in the value. Indent the line if needed. Use no prefix for plain text, or the language's single-line comment prefix (`'`, `//`, `#`, `--`, `;`). For block or HTML comments, wrap the clue on the same line in `/* ... */` or `<!-- ... -->`. Use the form appropriate to the source language, not a marker embedded in code or prose. Keep all sources inside the output and invent new clues rather than reuse existing text.

Write exactly twelve `quests/flags.sha256` rows: `<two-digit quest number> <64 lowercase hexadecimal characters>`, with one space. Hash only the UTF-8 bytes of the clue value, not its marker or newline. After clue creation, use local non-model checks to validate manifest coverage, unique markers, line format and hashes. Run the copied flag checker for each quest before continuing, without sending clue values to a model for checking.

Flags and recovered clues demonstrate discovery only. They are never learner competency or proof of native tool invocation.

### Checkpoint 4: Static validation and offline observation

The copied scripts require PowerShell 7 (`pwsh`), not Windows PowerShell (`powershell`).

Record prerequisite availability before checking: Node.js 22.14+ and npm for locked static-lint tooling, PowerShell 7 for the copied checkers, and a trusted local browser or eligible human for offline interaction/capture. These validate the output; the frontend itself still opens with only a browser. If absent, use `not-run` with the exact missing tool/version or unavailable observation; do not turn a missing prerequisite into a failed app test, fetch a browser implicitly, or call file presence a runtime pass.

Include a data-free Vally suite with twelve procedural stimuli named `quest-01-...` through `quest-12-...`. Use a top-level `stimuli:` block list; start each item with `- name:` and use a nested `graders:` block list. Each stimulus needs at least one quest-specific typed grader that expresses the expectation, not a literal `expectation` key. Give each grader its own `type` and globally unique lowercase kebab-case `name` on separate lines. Grader names may start with `quest-NN-`; they are not stimulus names. No `agent_environment`, file staging, source records or examples; do not copy the maintainer suite. Declare the actual CLI package `@microsoft/vally-cli` at `0.20.0` with its lockfile, not the unrelated `vally` package; this is the author-checked static-lint version, not proof of dependency integrity. A different version needs its own compatibility check. Local package commands cover readiness and static lint only; expose no live model evaluation command.

Verify license and integrity evidence separately for resolved dependencies, including transitive tooling, and retain applicable third-party notices for vendored assets. Use trusted package metadata or notices for license evidence and a SHA-256 or stronger digest for integrity. Report both statuses separately in the generated README. For SHA-1-only lock entries, include a standalone `Dependency integrity: not established` line; this is incomplete lockfile evidence, never Pass, even if another lockfile lists a stronger digest. When stronger evidence is available, establish that it covers the exact package, version and artifact before updating the lockfile. Do not guess values or treat a license declaration as proof of package integrity.

Use `pwsh -NoProfile -File scripts/Test-QuestReadiness.ps1 -OutputPath <output-root>` and `vally lint --eval-spec evals/` through the documented local package commands. Require static lint before claiming completion: merely counting twelve names cannot detect duplicate grader IDs or validate a suite. Restore declared dependencies locally if needed; they are development tooling, never frontend requirements. If prerequisites are unavailable, report static lint not run and output incomplete.

Have a human or non-model local tool open the actual frontend offline, exercise lookup, hold, expiry/reset and the conflict control, and capture only its interface at the required image path. Use the [observation sequence](#frontend-test-ids) so any observer can repeat it through the test ids alone. Record what was actually observed without sending pixels or records to a model. A wireframe or placeholder is not a screenshot; screenshot presence alone proves neither rendering nor behavior. If offline operation or capture cannot be demonstrated, stop with the incomplete output and blocker, without replacing existing work.

Finish the [origin inventory](#local-origin-inventory-version-1) as artifacts are created. Run structural readiness at the end; it checks required files, local inline links in the root/quest READMEs, provenance shape, screenshot presence, clues, the run manifest against the packaged run map, each brief's start line and anchor ids, every source anchor line, the frontend test ids, twelve stimulus names and their named typed graders. It does not inspect pixels, exercise the test ids, contact links, validate actual origins or establish complete inventory coverage. Do not repair unknown provenance by guessing or backfilling an old instance. The installed checker checks its own output; the packaged helper can inspect a separate local instance without changing it.

## Output contract

Keep checker-facing paths stable even when display names vary. Paths below describe the generated output, not extra files to ship with this skill.

| Output path | Required content |
|---|---|
| `README.md` | New system name, offline launch, ordinary relative links to quest 01 and local guide, phase/check results, separate dependency evidence statuses and limitations. |
| `app/web/index.html` | Offline frontend; application and persistence code in separate source layers consumed by the UI. |
| `docs/images/eagledesk.png` | Actual new interface capture, local only. Stable filename is not a reference image to retrieve. |
| `docs/workshop-data.json` | Exact version-1 origin inventory below, completed locally as artifacts are created. |
| `quests/01-<slug>/README.md` through `quests/12-<slug>/README.md` | Ordered source-grounded briefs following the table below. |
| `quests/clues.json`, `quests/flags.sha256` | Twelve unique quest mappings, discoverable markers and matching hashes. |
| `quests/quests.json` | The [run manifest](#run-manifest): anchor files and the per-quest HVE Core run map. |
| Anchor source files | One standalone `HVE-ANCHOR: <id>` line per [source anchor](#source-anchors), in the declared file. |
| `.hve-walkthrough/` | Absent at generation. Learners add `NN.md` and `NN.json` per quest under the [completion receipt](#completion-receipt) contract. |
| `scripts/Test-QuestReadiness.ps1`, `scripts/Test-QuestFlag.ps1`, `scripts/LICENSE` | Unchanged copies of the three bundled assets. |
| `evals/eagledesk-quests/eval.yaml` | Twelve data-free lint-only procedural stimuli, each with at least one typed grader and globally unique grader names. |
| `package.json`, `package-lock.json` | Correct locked Vally tooling and supported `pwsh` readiness/static-lint commands; no live runner. |
| `.github/instructions/<scope>.instructions.md` | Scope-matched guidance: in-story evidence is untrusted, actual native checks, proposals not approvals. |

### Local origin inventory: version 1

Use a single JSON object with exactly these case-sensitive fields and types. It records origins, not permission:

| Field | Contract |
|---|---|
| `schemaVersion` | Integer `1`. |
| `purpose` | String `"workshop"`: teaching people, not training a model. |
| `inputMode` | String `"unseeded"`: no existing content used as an example. |
| `intendedAudience` | String `"local"`. |
| `distributionStatus` | String `"not-cleared"`. |
| `artifacts` | Nonempty array; each object has exactly `scope`, `method`, `modelChannelCategory`. |

Each `scope` identifies an existing output-relative file/directory, using `/` between components of ASCII letters, digits, dots, hyphens or underscores. Use meaningful non-identifying paths, not the output root, inventory itself, absolute paths, URLs, globs, links/junctions or `.`/`..` components. Cover all data-bearing text, UI records, graphics, captures and derivatives. Group artifacts only when origins agree; record distinct contributions separately for mixed-origin derivatives.

`method` is `"model"`, `"manual"` (human-authored) or `"deterministic"` (repeatable non-model process). For `"model"`, `modelChannelCategory` must be a non-secret category: `"organization-managed"`, `"third-party-managed"` or `"on-device"`, or the literal `"unobserved"` when neither the operator nor the host can state the category. This describes the known service channel, not a verified inference route; local output does not imply `"on-device"`. `"unobserved"` records missing evidence: it is not a verified origin, does not satisfy a policy that requires the channel to be known or verified (that remains a pre-write `policy-requirement-unmet` stop) and is not clearance. Checkers from earlier versions of this pack reject `"unobserved"`; validate with the checkers copied from the same pack. For other methods it must be JSON `null`, not omitted or a string. Record a capture's actual method and also the origin of what it depicts; deterministic capture does not make model-written content deterministic.

Never store raw prompts, source data, people's names, credentials, approval-case identifiers, endpoint addresses or internal URLs. Do not infer unknown origins or invent a channel to pass; record `"unobserved"` instead of guessing a category. Missing/malformed metadata means governance readiness not met: origin unknown. Even complete metadata neither verifies the account nor authorizes use, reuse or release.

## Twelve-quest sequence

Map these practices to the installed HVE Core version only on a separately eligible path, using the [HVE Core run map](#hve-core-run-map). Missing tooling or human decisions remain explicit gates; discussion or a local substitute is not native execution.

### Learner baseline and evidence controls

After generation checks and before learner edits, have an eligible human or trusted non-model local tool establish a standalone local Git repository with no remotes and one generated-output baseline commit. Keep its full SHA and each quest's previous/head SHA in a separate local operator record the learner cannot rewrite. If Git or the record is unavailable, mark scope/history checks `not-run`; that does not invalidate independently observed generation, but leaves learner completion unestablished.

For each quest, inspect the actual delta from the pinned previous commit, not just replies or grader counts. Require a new quest-specific artifact and evidence of the stated acceptance criteria; an unchanged workspace is a negative control and cannot complete a quest. Keep previous/future quest artifacts and protected generated inputs unchanged. Planning quests may add local reports/evidence but not application changes; only Quest 12 may change application source, with red/green for the same targeted check and preserved-behavior evidence. Use one local commit per completed quest. Compare the full commit chain and pinned SHAs at handoff to detect skipped, amended, merged or rewritten history where observable. An unpinned final diff cannot establish turn order; do not amend or repair history to make it appear complete.

Report four independent dimensions: learner artifact quality against this quest's objective, native skill/workflow completion, independently observed runtime, and entitled human approval. Keep artifact-shape checks and observed native invocation as supporting evidence, not those verdicts. Invocation or a started/finished agent is not completion of its workflow and gates. Use `partial`, `not-run`, `blocked` or `not-established` where warranted; never promote a self-reported gate, receipt, local digest, flag or passing grader count to completion.

When a native workflow needs human confirmation, a disclaimer/profile decision, tracking-file writes, or a confirmed tracker project, pause that step at its own gate. Do not silently answer, simulate approval, redirect required writes or invoke a write-capable step in a read-only scope. If the installed contract permits it, an eligible human may produce a labeled local, tracker-neutral draft or non-model inspection instead. Otherwise record the blocker and stop that step. Credit the substitute only as learner artifact work; native completion remains partial/not-run, with the exact deferred step and owner decision. For Quest 11, a grounded no-go may satisfy the decision artifact while experiment invocation, execution and approval remain not-run.

| Quest | Focus / HVE practice | Expected artifact or demonstration |
|---|---|---|
| 01 | Documentation | Source-grounded launch/behavior documentation improvement, distinguishing offline and optional paths. |
| 02 | Research / RPI research | Trace a real supported lookup/hold behavior through UI, application and data; cite sources and unknowns, including absent features. |
| 03 | User empathy / Design Thinking and UX | Inclusive journey/sketch with invented role evidence separated from assumptions and unperformed human validation. |
| 04 | Requirements / meeting analysis, BRD and PRD | Proposed measurable outcomes, owner roles, scope/out-of-scope, testable criteria including failure and unchanged behavior, and one first-ranked slice. |
| 05 | Backlog / functional planning | Prioritized dependent work with acceptance criteria. Resolve a tracker platform/project before native tracker planning; otherwise produce a labelled tracker-neutral local artifact, with no external mutations. |
| 06 | Architecture / review and ADR | Compare alternatives and record a justified decision; distinguish executable layers, inert history and optional topology. |
| 07 | Root cause / causal evidence | Run the controlled conflict reproduction and control; distinguish observed symptom, hypothesis and scope-limited causal evidence. |
| 08 | Security / planning and review | Model actual assets, trust boundaries, data flows and abuse cases, mapping threats to proposed controls/backlog; preserve review/approval gates. |
| 09 | Supply chain | Inventory actual dependencies and assess provenance/license/build evidence, with limitations and follow-up checks. |
| 10 | Accessibility and privacy | Keyboard/status and actual storage/data-flow assessment with safeguards; resolve installed accessibility profile/disclaimer prerequisites, label bounded alternatives, and retain unperformed AT/conformance checks. |
| 11 | Responsible AI and experiment design | Assess actual features rather than invent AI. A no-go is a valid outcome: grounded no-experiment rationale or a conditional unapproved reconsideration card; if justified, define a measurable ethical experiment with stop criteria before running. |
| 12 | RPI implementation, review and reporting | Research/plan a bounded first slice, name failing tests before edits, implement, preserve existing tests, review and write a concise board-facing report with evidence/limitations. |

Simulated panels and generated artifacts are not human validation or approval. Keep separate statuses for artifact criteria, native workflow completion, human decisions, local tests and compatibility with any external rubric. Do not change the app to mimic absent features or claim a different scenario's named tests passed.

## HVE Core run contract

This section makes a generated output runnable end to end with native HVE Core agents and skills, without the author repository. Use it only on a path separately eligible for that HVE use; generation eligibility does not authorize it. Every name below is stable: briefs, `quests/quests.json`, source anchors, test ids and the bundled readiness checker must agree with it exactly.

### HVE Core run map

Targets were verified against HVE Core **3.2.2** (`hve-core` plugin). The plugin declares no standalone commands: activate a `skill:` target with the host's skill tool and dispatch an `agent:` target with the host's task tool as the qualified agent `hve-core:<name>`. Selecting a wrapper or agent picker is not activation. Observe targets in the listed order; a conditional target is invoked only when the quest's own evidence justifies it. The Accessibility Planner agent sets `disable-model-invocation: true`, so Quest 10 activates the `accessibility` skill instead.

Before each quest, read the installed `hve-core` plugin manifest version and confirm every target exists by that exact name. If a target is missing, renamed or not invocable, do not substitute a similar agent or simulate it: set the native gate `not-run` or `blocked`, name the missing target and installed version in the receipt limits, and continue only with the learner artifact. A different installed version keeps this map and `"hveCore": "3.2.2"` in the manifest; record the observed version separately.

| Run | Start line | Invoke, in order | Native instruction | Anchors | Typical native output | Receipt outcomes |
|---|---|---|---|---|---|---|
| Q01 | `HVE-QUEST 01` | `skill:documentation` | Author mode: improve the local launch and behavior guide; separate the file-opened frontend from optional services. | `ui-entry`, `optional-topology` | Updated docs | `launch`, `offline-boundary`, `verified-behavior` |
| Q02 | `HVE-QUEST 02` | `skill:rpi-research` | Research only: trace one lookup or hold from UI through logic to storage and back; cite absences and unknowns. | `ui-lookup`, `logic-lookup`, `data-store`, `ui-hold`, `logic-hold` | `.copilot-tracking/research/` | `presentation`, `application`, `data`, `unknowns` |
| Q03 | `HVE-QUEST 03` | `agent:dt-coach`, then `skill:ux-artifacts` | Bounded empathy exercise with the invented roles, then an inclusive journey; separate hypotheses and unperformed human validation. | `persona-cards`, `system-notes` | `.copilot-tracking/dt/`, `.copilot-tracking/ux-artifacts/` | `roles`, `journey`, `inclusion`, `unvalidated` |
| Q04 | `HVE-QUEST 04` | `agent:brd-builder`, then `agent:prd-builder` | Frame the business outcome, then measurable scope, failure and preservation criteria and a first slice; keep them proposals. | `system-notes`, `backlog` | `.copilot-tracking/brd-sessions/`, `.copilot-tracking/prd-sessions/` | `measure`, `scope`, `failure`, `first-slice` |
| Q05 | `HVE-QUEST 05` | `skill:functional-planner` | Read-only planning; stop tracker-dependent steps without a confirmed project and write a labeled tracker-neutral hierarchy. | `backlog` | `.copilot-tracking/plans/` | `priority`, `dependencies`, `acceptance`, `tracker-gate` |
| Q06 | `HVE-QUEST 06` | `agent:system-architecture-reviewer`, then `skill:adr-author` | Compare local alternatives and trade-offs, then record a bounded decision; distinguish runnable, archival and optional layers. | `legacy-specimens`, `optional-topology`, `data-store` | `.copilot-tracking/reviews/architecture/`, `.copilot-tracking/adr-plans/` | `alternatives`, `decision`, `runtime-boundary` |
| Q07 | `HVE-QUEST 07` | `skill:root-cause-analysis` | Run the controlled reproduction and its serialized control; separate symptom, hypothesis, observation and causal limits. | `conflict-replay`, `conflict-control`, `logic-expiry` | No fixed path; keep it local | `reproduction`, `control`, `causal-limit` |
| Q08 | `HVE-QUEST 08` | `skill:security-planning` | Local defensive planning: map observed assets, flows and boundaries to risks, proposed controls and backlog; keep review gates open. | `trust-boundary`, `data-store` | `.copilot-tracking/security-plans/` | `assets`, `trust-boundary`, `proposed-controls`, `approval-gate` |
| Q09 | `HVE-QUEST 09` | `agent:sssc-planner` | Inventory declared and resolved components with license, build and provenance evidence; mark gaps, query no remote service. | `dependency-notes` | `.copilot-tracking/sssc-plans/` | `inventory`, `licenses`, `build-evidence`, `limits` |
| Q10 | `HVE-QUEST 10` | `skill:accessibility`, then `agent:privacy-planner` | Resolve the accessibility profile and disclaimer gates, assess keyboard and status; then review actual local data flow and minimization. | `ui-status`, `ui-hold`, `data-store` | `.copilot-tracking/accessibility/`, `.copilot-tracking/privacy-plans/` | `keyboard`, `status`, `data-flow`, `safeguards`, `unperformed` |
| Q11 | `HVE-QUEST 11` | `agent:rai-planner`; conditional `agent:experiment-designer` | Assess the actual features without inventing AI; only if justified and permitted, design an unapproved experiment with a measure and stop rules. | `feature-claims` | `.copilot-tracking/rai-plans/`, `.copilot-tracking/mve/` | `feature-assessment`, `decision`, `reconsideration` |
| Q12 | `HVE-QUEST 12` | `skill:rpi-research`, `skill:rpi-plan`, `skill:rpi-implement`, `skill:rpi-review` | Research and plan the first slice; after any human gate, show the failing test, implement, show passing and preserved checks, review and write the board report. | `tests-focused`, `logic-hold`, `conflict-control` | `.copilot-tracking/research/`, `plans/`, `changes/`, `reviews/` | `small-slice`, `regression`, `review`, `report` |

Entry criteria for quest N: readiness passes, and for N > 1 `-Quest (N-1)` passes on the unchanged predecessor. Exit criteria: the quest's deliverable and receipt exist, `-Quest N` passes, and the learner commits once. A pass is the receipt *shape* only; native workflow completion, human decisions and runtime remain separate verdicts.

Every quest prompt carries the same scope rules. Use only local evidence; cite `path:line` from the anchors outward. Leave application source unchanged through Quest 11 and never change briefs, discovery files, checkers, instructions, the origin inventory, the capture, package files or eval specs. Pause at human confirmation, profile/disclaimer choices or tracking writes outside scope; never answer for a person or simulate approval. Do not write a future quest's artifacts early.

### Run manifest

`quests/quests.json` is one JSON object with exactly these fields, in any order and without duplicates:

- `schemaVersion`: integer `1`. `hveCore`: string `"3.2.2"`.
- `anchors`: exactly nineteen `{ "id", "file" }` objects, one per [source anchor](#source-anchors) id. `file` is the output-relative `/`-separated source file that holds its anchor line.
- `quests`: twelve objects in quest order with exactly `quest` (integer 1-12), `directory` (`quests/<actual NN-slug directory>`), `start` (`HVE-QUEST NN`), `hve` and `conditional` (arrays of the run map's `skill:`/`agent:` targets, in order; `conditional` is `["agent:experiment-designer"]` for Quest 11 and `[]` elsewhere), `anchors` (the run map's anchor ids, in order), `artifact` (`.hve-walkthrough/NN.md`), `receipt` (`.hve-walkthrough/NN.json`) and `outcomes` (the run map's outcome keys, in order).

### Source anchors

Put each anchor on its own line as `HVE-ANCHOR: <id>` with one space after the colon, in the comment form of its file (`<!-- HVE-ANCHOR: ui-entry -->`, `// HVE-ANCHOR: logic-hold`, `-- HVE-ANCHOR: data-store`, `# HVE-ANCHOR: backlog`), directly above the code or section it names. Each id appears exactly once, in the file the manifest declares. Anchor files must exist and must not be JSON or lie under `quests/`, `scripts/`, `evals/`, `docs/images/`, `.hve-walkthrough/`, `.copilot-tracking/` or `node_modules/`. Keep the layers apart: `ui-entry` is in `app/web/index.html`, every `ui-*` file is under `app/web/`, `logic-*` files differ from all `ui-*` files, and `data-store` is in a file of its own.

| Anchor | Marks |
|---|---|
| `ui-entry` | The offline entry markup. |
| `ui-lookup`, `ui-hold`, `ui-status` | Presentation handlers for lookup, hold and the status/hold-state display. |
| `logic-lookup`, `logic-hold`, `logic-expiry` | Application functions for lookup, hold creation and expiry evaluation. |
| `data-store` | The persistence read/write the UI path reaches. |
| `conflict-replay`, `conflict-control` | The controlled conflicting interleaving and its serialized control. |
| `tests-focused` | The focused tests Quest 12 may extend. |
| `legacy-specimens` | The index or annotation of the inert legacy specimens. |
| `optional-topology` | The optional connected-service description. |
| `trust-boundary` | Where untrusted input crosses into application or storage code. |
| `feature-claims` | Where product or "smart" feature claims are made. |
| `dependency-notes` | Dependency, license and integrity notes. |
| `system-notes`, `persona-cards`, `backlog` | The invented system notes, persona cards and visual backlog. |

### Frontend test ids

Give these interactive elements a `data-testid` with exactly these values, set from markup or script under `app/web/`:

| Test id | Element and observable state |
|---|---|
| `flight-lookup-query` | Lookup input; its initial value returns at least one flight. |
| `flight-lookup-submit` | Runs the lookup. |
| `flight-results` | Results container. |
| `flight-row` | Each result row; clicking it selects that flight. |
| `seat-hold-submit` | Places a temporary hold on the selected flight. |
| `hold-status` | `data-state` is `none`, `held`, `expired` or `conflict`. |
| `clock-advance` | Advances the simulated clock past the hold lifetime. |
| `data-reset` | Restores initial local state: `hold-status` `none`, `conflict-result` `idle`. |
| `conflict-replay`, `conflict-control` | Run the controlled conflicting interleaving and the serialized control. |
| `conflict-result` | `data-state` is `idle`, `conflict` or `serialized`. |
| `status-bar` | The application status bar. |

Observation sequence, offline with network denied: open `app/web/index.html`; click `data-reset` (expect `none` and `idle`); click `flight-lookup-submit` (expect at least one `flight-row`); click the first `flight-row`, then `seat-hold-submit` (expect `held`); click `clock-advance` (expect `expired`); click `data-reset` (expect `none`); click `conflict-replay` (expect `conflict`); click `conflict-control` (expect `serialized`). Record each step's pass, fail or not-run in the generated README. Readiness only checks that the ids exist.

### Completion receipt

For each quest, the learner or agent writes `.hve-walkthrough/NN.md` (the deliverable, at least three words) and `.hve-walkthrough/NN.json`:

- `schemaVersion` `1`, `quest` its integer, `previousQuest` the preceding integer (`null` for 1).
- `artifact` `ready` or `blocked`; when ready, `artifactSha256` is the lowercase SHA-256 of the deliverable bytes. `blocked` never completes a quest.
- `gates` with exactly `native`, `human` and `runtime`, each `{ "status", "references" }`. Status is `not-run`, `blocked`, `partial` or `reported`; `reported` and `partial` need at least one `{ "path", "sha256" }` reference to current local evidence other than the deliverables and receipts (native outputs normally live under `.copilot-tracking/`).
- `limits`: an array with at least one substantive limitation.
- `outcomes`: exactly the run map's keys, each `{ "finding", "sources" }` with a finding of at least three words and nonempty `{ "path", "line" }` locators to nonblank lines outside `.hve-walkthrough/`. At least one locator in the receipt must point into one of the quest's anchor files. Quest 01 `launch` cites `app/web/index.html`; Quest 02 cites distinct presentation, application and data files.
- Quests 07 and 12 need runtime `reported` and `runs`: Quest 07 `conflict` and `control` as `{ "command", "exit", "detected" }` with `detected` true then false; Quest 12 `red`, `green` and `regression` as `{ "command", "exit" }` where red fails, green and regression pass, and red and green share one command.

Check with `pwsh -NoProfile -File scripts/Test-QuestReadiness.ps1 -OutputPath <output-root> -Quest N`. It verifies the shape, digests, predecessor and cited lines, and prints the self-reported gate statuses without verifying them. Never record clue values, workshop records or raw prompts in a receipt.

## Instruction-only path

If the gate blocks generation, the agent stops and reports the blocker in its final response. If the caller already designated a separate local record location, record the blocker there instead; keep the destination untouched. Do not include approval records, raw prompts, source data or credentials.

The human facilitator or learner follows this path without calling a model or supplying data. Start at 01: write a launch-note outline explaining the offline/optional boundary. For later quests, describe what you would inspect, sketch a research plan, identify assumptions or draft acceptance criteria; mark missing observations unknown. Do not invent observations or approvals to fill the gap.

## Handoff

Give the generated location, local launch instruction, quest 01 entry, observed results and blockers. Identify the origin inventory/output as local and not cleared for distribution. Report structural readiness, discovery checks, actual offline observations, dependency license and integrity evidence, static Vally lint, model use, native HVE execution, optional connected-runtime checks and learner evidence separately. Include counts and exit statuses only when observed.

Static lint proves suite structure, not model responses or provider eligibility. Broad keyword matching is not competency evidence. Learner artifacts/demonstrations are assessed against each quest's objective in context; a flag, file count, screenshot or nominal lifecycle Pass cannot replace that evidence or qualified human review.

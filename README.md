# HVE Core Quests

![Flight 95 title card, an illustration rather than a screenshot: a battleship-gray Windows 95-era window with a pixel airliner and a boarding pass for twelve quests, boarding at gate 01, Documentation.](docs/diagrams/flight95-title-card.svg)

<p align="center"><sub>Illustrated title card in the Flight 95 style, not a screenshot. Every playground is generated fresh, so capture your own locally.</sub></p>

| [🛫 Start here](#start-here-instruction-only-workshop) | [💾 Generate](#generate-a-local-playground) | [🧭 Run with HVE Core](#run-the-quests-with-hve-core) | [🏗️ Architecture](#three-tier-reservation-system) | [📦 Customer pack](#customer-pack-and-author-workbench) | [🔧 Maintainers](#maintainer-checks) |
|:---:|:---:|:---:|:---:|:---:|:---:|

**Flight 95** is the workshop's nickname for this scenario: a battleship-gray, Windows 95-era airline reservation app that you generate fresh, give your own invented name, then investigate and modernize across twelve quests.

This repository contains **workshop instructions**, not a sample dataset or a runnable application. Twelve quests teach people to investigate and modernize a legacy reservation system. A separately created playground runs locally; neither the playground nor its screenshots belong in the public instruction set.

## Start here: instruction-only workshop

> [!TIP]
> **Boarding call:** you can read these instructions and do the outline activities below unaided. **Using Copilot to generate the playground or work through HVE Core quests uses a model**, with the host's authentication, plan entitlements and usage limits. Local files and an offline app do not make an agent session model-free.

For the **human-only outline path**, read the [quest sequence and HVE practice map](.github/skills/legacy-quest-formula/SKILL.md#twelve-quest-sequence) in order. Start with **01 Documentation**: draw the boundary between the offline frontend and an optional service, then write a launch note that explains what does *not* need to be running. For later quests, work from the objectives: sketch a research plan, identify assumptions, or draft acceptance criteria. Mark missing observations as unknown rather than inventing evidence. This is preparation, not a completed source-based walkthrough or native HVE execution. Asking Copilot to do it is still model use; no particular free or paid plan is promised here.

### The twelve quests

🛫 **Departures board:** board at quest 01 and fly the rest in order.

| Quest | Practice | Instruction-only activity |
|---|---|---|
| 01 | 📖 Documentation | Explain the offline launch in your own words. |
| 02 | 🔎 Research | List the observations needed to trace a seat hold. |
| 03 | 💬 User empathy and design | Identify assumptions that would need validation with users. |
| 04 | 📋 Requirements | Define an observable outcome and an open question. |
| 05 | 🗂️ Backlog planning | Order the investigation tasks by their prerequisites. |
| 06 | 📐 Architecture and ADR | Compare two ways to separate the frontend from the service. |
| 07 | 🧩 Root cause | Describe a comparison that could distinguish two explanations. |
| 08 | 🛡️ Security | Mark a trust boundary on the architecture diagram and explain a control. |
| 09 | 📦 Supply chain | List what you would check before accepting a dependency. |
| 10 | ⌨️ Accessibility and privacy | Plan a keyboard-only walkthrough and a data-minimization check. |
| 11 | 🧪 Responsible AI and experiments | Assess whether AI is justified; define reconsideration criteria or a measure and stop condition. |
| 12 | 🛠️ Implementation, review and reporting | Draft acceptance criteria and distinguish planned work from observed results. |

## Generate a local playground

> [!IMPORTANT]
> **Pre-flight check.** Local describes the output location and application runtime, not where Copilot inference occurs. Generation uses a model, and separately permitted HVE teaching sessions submit scoped source/evidence to their model service. Use the service only if your agreements and policies permit teaching this audience. If they require a particular route, fallback, isolation or independent verification, satisfy that requirement first; if you cannot, use the unaided instruction-only workshop. Otherwise, settings Copilot Chat does not expose are recorded as unobserved, not treated as a reason to stop.

The origin inventory records the service category you know (organization-managed, third-party-managed or on-device), which does not require host telemetry. If neither you nor the host can state it, the inventory records the literal `unobserved` category. That records missing evidence, not a verified origin, policy satisfaction or clearance. Readiness checkers from packs before this change reject `unobserved`; validate an output with the checkers copied from the same pack.

1. 📁 Copy only the [four-file formula directory](.github/skills/legacy-quest-formula/) under `.github/skills/` in a fresh workspace. Start a new chat there with no attachments, prior examples or retrieved sources. Check the [validation prerequisites](#what-each-path-needs) before generating: direct Node tests and browser observations are needed at Checkpoint 2, not just at handoff. [Install HVE Core](https://github.com/microsoft/hve-core/blob/main/docs/getting-started/install.md) separately if you will use its tools for the quests.
2. ✍️ Replace the placeholders below with a label you invent for this run and a **new or empty local directory outside the workspace and formula checkout**. Send both lines as one Copilot Chat message if the confirmation is true. `airline-name` and a three-uppercase-letter `airline-code` are optional invented labels. Do not supply examples; there is no seeded mode, even for maintainers.

   ```text
   /legacy-quest-formula system-name=<invented-label> output="C:\Workshops\<new-folder>"
   I confirm this is permitted workshop training, the intended audience is appropriate, and applicable agreements and policies permit this use with the selected service.
   ```

   An equivalent explicit confirmation for this run works too. If you omit it, the skill asks once before writing; if you decline or cannot confirm, it does not generate. No credentials or legal documents are needed in chat. Confirmation covers only this use, not live evaluation, use by another HVE tool or release.

3. 🌐 In the new destination, open `app/web/index.html` directly in a browser. No backend, container, network or npm installation is needed for the frontend. Complete the generation checks and twelve-row `docs/walkthrough-support.md` review before following the generated `README.md` link to quest 01. Any connected stack has separate local setup instructions.
4. 📸 During validation, capture the **new local interface** for the generated guide, excluding other windows and personal information. Store it only in the destination at `docs/images/eagledesk.png` and record its origin alongside the other artifacts. Do not use an archived image or attach the capture to a public branch, issue or workshop handout.

The formula requires a connected exercise, not merely a page that opens: flight/passenger/hold state, inventory and expiry transitions, deterministic conflict/control diagnostics, preserved-behavior tests, and an unresolved bounded defect for the final implementation quest. Invented role tensions, discussion notes, candidate backlog, legacy specimens and feature/dependency inventories give the agents material to investigate without supplying finished answers. The [minimum system and per-quest support contract](.github/skills/legacy-quest-formula/SKILL.md#minimum-executable-system) defines that depth; a structural checker pass alone does not establish it.

Generation validates as it goes. Each of the four checkpoints ends with named local checks; the agent may make up to three targeted repairs per checkpoint, rerunning all of that checkpoint's checks each time, and posts a one-line result per check, such as `Checkpoint 2/4 | hold-trace | pass | exit 0 | - | repair 1/3`. Gate stops, missing tools or observers and dependency-evidence gaps are not retried. Repairs may not weaken tests or checkers or remove the intentional final-quest defect. When the budget runs out, generation stops as incomplete and keeps the partial work for your decision. The generated README keeps every check's status history. See [Validation, repair and progress](.github/skills/legacy-quest-formula/SKILL.md#validation-repair-and-progress).

### Run the quests with HVE Core

Each generated brief ends with a copyable **Run with HVE Core** prompt: a start line such as `HVE-QUEST 01`, the HVE Core 3.2.2 agent or skill to use, the `HVE-ANCHOR:` source lines to read first, permitted changes, observations, stop conditions, and where to write the deliverable and receipt. `quests/quests.json` holds the same map for agents. The [run map](.github/skills/legacy-quest-formula/SKILL.md#hve-core-run-map) lists all twelve; for example, Quest 01 uses the `documentation` skill and Quest 06 the `system-architecture-reviewer` agent, then the `adr-author` skill. Stable `data-testid` handles let a person, agent or browser tool exercise lookup, hold, expiry, reset and the conflict control, not just startup.

Before learner edits, establish the [local Git baseline and evidence controls](.github/skills/legacy-quest-formula/SKILL.md#learner-baseline-and-evidence-controls), with no remotes and independently held commit pins. Confirm eligibility for HVE teaching separately from generation, and check the installed targets and human gates. A full learning route is provided, but unavailable native tools or approvals remain explicit blockers, not simulated completions. Only Quest 12 changes application source; it adds targeted tests while preserving baseline tests. Its repaired behavior is assessed against the chosen acceptance criteria, not a requirement to keep the original defect.

**Local-only remains the default.** Q03 produces persona hypotheses, Q04 unsigned BRD/PRD proposals, and Q05 tracker-neutral ranking. Separate opt-in can enable real workshop participant conversation, governed workshop-owner review/sign-off, or authorized read-only discovery for a concrete PRD in a confirmed supported training target, respectively. None permits remote writes or external disclosure of workshop content. Q11's deterministic/no-AI no-go is a valid scoped recommendation, not completed RAI or an authorized, designed or executed experiment.

Generated briefs and walkthrough support include [native pause/resume cards](.github/skills/legacy-quest-formula/SKILL.md#native-pause-and-resume): the unresolved question/phase, entitled role, evidence, exact quest-owned files/effects, fallback and resume point. Real responses must precede continuation; no pre-filled consents or synthetic sign-offs. The run map includes canonical paired BRD/PRD documents and state, with narrowly scoped governed outputs. Resume preserves the predecessor, attempt and prior evidence; a committed quest rerun is a separate pinned attempt, not a rewrite.

Q07 collects its **own fresh conflict/control pair** within the attempt on the same pinned pre-fix predecessor. Both diagnostics must exit 0 and only the conflict run detects the violation. Q04 or other historical traces remain context, not fresh execution. Q12 still requires a failing red test, then the same test green and passing preservation checks.

🗺️ **Flight plan:** each gate lists the HVE Core 3.2.2 agents (🤖) and skills (🧰) it calls, in order. Quest 01 is boarding.

```mermaid
%%{init: {"theme": "base", "flowchart": {"wrappingWidth": 280}, "themeVariables": {"fontFamily": "Tahoma, Verdana, Arial", "primaryColor": "#c0c0c0", "primaryTextColor": "#000000", "primaryBorderColor": "#000000", "lineColor": "#808080", "clusterBkg": "#dfdfdf", "clusterBorder": "#000080", "titleColor": "#000080", "edgeLabelBackground": "#ffffff"}}}%%
flowchart TB
  subgraph leg1 ["✈️ Leg 1 · discover"]
    direction LR
    q01["01 Documentation<br/>🧰 documentation"] --> q02["02 Research<br/>🧰 rpi-research"] --> q03["03 User empathy and design<br/>🤖 dt-coach<br/>→ 🧰 ux-artifacts"] --> q04["04 Requirements<br/>🤖 brd-builder<br/>→ 🤖 prd-builder"]
  end
  subgraph leg2 ["✈️ Leg 2 · plan and diagnose"]
    direction LR
    q05["05 Backlog planning<br/>🧰 functional-planner"] --> q06["06 Architecture and ADR<br/>🤖 system-architecture-reviewer<br/>→ 🧰 adr-author"] --> q07["07 Root cause<br/>🧰 root-cause-analysis"] --> q08["08 Security<br/>🧰 security-planning"]
  end
  subgraph leg3 ["✈️ Leg 3 · harden and deliver"]
    direction LR
    q09["09 Supply chain<br/>🤖 sssc-planner"] --> q10["10 Accessibility and privacy<br/>🧰 accessibility<br/>→ 🤖 privacy-planner"] --> q11["11 Responsible AI<br/>and experiments<br/>🤖 rai-planner, then<br/>🤖 experiment-designer<br/>if justified and permitted"] --> q12["12 Implementation,<br/>review and reporting<br/>🧰 rpi-research → rpi-plan<br/>→ rpi-implement<br/>→ rpi-review"]
  end
  leg1 --> leg2 --> leg3
  classDef gate fill:#c0c0c0,stroke:#000000,stroke-width:2px,color:#000000
  classDef boarding fill:#000080,stroke:#000000,stroke-width:2px,color:#ffffff
  class q02,q03,q04,q05,q06,q07,q08,q09,q10,q11,q12 gate
  class q01 boarding
```

🔁 **Every quest flies the same loop:**

```mermaid
%%{init: {"theme": "base", "flowchart": {"wrappingWidth": 280}, "themeVariables": {"fontFamily": "Tahoma, Verdana, Arial", "primaryColor": "#c0c0c0", "primaryTextColor": "#000000", "primaryBorderColor": "#000000", "lineColor": "#808080", "edgeLabelBackground": "#ffffff"}}}%%
flowchart LR
  start["🎫 Start line<br/>HVE-QUEST NN"] --> pilot["🧭 Agent or skill<br/>from quests/quests.json"] --> anchors["📍 Read the<br/>HVE-ANCHOR lines"] --> receipt["📝 .hve-walkthrough/NN.md<br/>and NN.json receipt"] --> check["✅ Test-QuestReadiness.ps1<br/>-Quest N"]
  check -. "next quest" .-> start
  classDef gate fill:#c0c0c0,stroke:#000000,stroke-width:2px,color:#000000
  class start,pilot,anchors,receipt,check gate
```

After each quest, write `.hve-walkthrough/NN.md` and `NN.json` in the output and run its exit check from the output directory:

```powershell
pwsh -NoProfile -File scripts/Test-QuestReadiness.ps1 -OutputPath . -Quest 1
```

> [!NOTE]
> It checks the receipt's shape, digests, cited source lines, anchor coverage, preceding quest and declared runtime exit patterns. Native, human and runtime gates are self-reported; a pass does not independently attest freshness, invocation, workflow completion, human decisions, runtime behavior or competency. Exercise exit checks, human decisions and native completion remain separate. If your installed HVE Core is not 3.2.2, verify each named agent or skill before use.

### Three-tier reservation system

![Optional three-tier example: a browser workstation calls a .NET reservation service, which reads and writes reservations in PostgreSQL.](docs/diagrams/playground-stack.svg)

**Offline, the browser does all three jobs:** HTML and CSS present the interface, JavaScript handles reservations, and browser storage holds the state. Only the connected example uses separate service and data tiers; it can also include a proxy and Mono/XSP WebForms. Classic ASP, VBScript, VB6/COM and T-SQL are source specimens for inspection, not runtime dependencies. The [maintainer tools](#maintainer-checks) check the workshop; they do not run the app.

The [source and interface contract](.github/skills/legacy-quest-formula/SKILL.md#checkpoint-2-executable-source-and-truthful-evidence) describes the battleship-gray Windows 95 airline business app: dense panes, inset fields and beveled controls, without an imitation Start button or taskbar. See the [output contract](.github/skills/legacy-quest-formula/SKILL.md#output-contract) for paths, actual screenshots and provenance requirements. The [safety gate](.github/skills/legacy-quest-formula/SKILL.md#safety-gate) distinguishes local creation, evaluation, cross-team reuse and external distribution.

> [!CAUTION]
> Obtain a separate decision and agreed disclosure for any sample distribution **before** sharing, including a public commit. A fictional-use label is not release approval.

## Customer pack and author workbench

Copy only `.github/skills/legacy-quest-formula/` into a clean eligible workspace. Its complete distributable is **four files**:

```text
📁 legacy-quest-formula/
├── 📜 SKILL.md
├── 📁 scripts/
│   ├── 🧰 Test-QuestReadiness.ps1
│   └── 🚩 Test-QuestFlag.ps1
└── ⚖️ LICENSE
```

| File in the skill folder | Purpose |
|---|---|
| 📜 `SKILL.md` | Self-contained generation prompt, safeguards, output contract, twelve quests and the [HVE Core run contract](.github/skills/legacy-quest-formula/SKILL.md#hve-core-run-contract): run map, manifest, source anchors, frontend test ids and completion receipt. |
| 🧰 `scripts/Test-QuestReadiness.ps1` | Deterministic local structural check, including the run manifest, anchors and test ids; `-Quest N` checks one quest's completion receipt. Copied unchanged into the new output. |
| 🚩 `scripts/Test-QuestFlag.ps1` | Deterministic discovery check, copied unchanged into the new output. |
| ⚖️ `LICENSE` | MIT notice copied with the checkers. |

The scripts avoid generating different validation rules for every customer; there is no reference app or sample data to install. The generated repository will have its own app, docs, quests and local checks, created in the separate destination. Those output files are not part of the distributed pack.

Everything outside the skill folder is repository metadata, documentation or the **author-only workbench**. Customers do not need root `package.json`/lockfile, `tests/`, `scripts/eval-preflight.cjs`, `evals/` or author evidence to generate the exercise. The generation procedure must not consult those files as examples.

### What each path needs

| Path | Needs | Does not need |
|---|---|---|
| 📖 Unaided instruction-only workshop | A human reading this README and skill text and writing outlines without Copilot. | Copilot/model access or a generated application; this is not native quest execution. |
| 💾 Generate an output | The four-file pack in a fresh eligible Copilot workspace, applicable service access/usage entitlement, and the run confirmation. Uses a model. | This repository's npm manifest, tests or evaluation results. |
| 🌐 Open the generated frontend | A local browser. | A backend, container, network or npm installation. |
| ✅ Validate the generated output (Checkpoints 2-4) | PowerShell 7, Node.js 22.14+ with npm for the output's own locked `@microsoft/vally-cli` 0.20.0, and a trusted local browser or eligible human for offline interaction, capture and walkthrough-support review. | This repository's workbench; the checks themselves use no model. |
| 🔧 Author workbench ([maintainer checks](#maintainer-checks)) | Node.js 22.14+, npm, PowerShell 7 and this checkout's locked devDependencies. | A model run or a generated output; tests use synthetic local fixtures. |
| 🧭 Native HVE Core quest practice | A separate [HVE Core installation](https://github.com/microsoft/hve-core/blob/main/docs/getting-started/install.md), eligible Copilot model access, the generated source/evidence, local validation tools and Git for pinned learner history. | The author workbench; local app execution does not remove model usage. |

> [!NOTE]
> Restoring locked packages may need access to a package registry or a local mirror, depending on your environment. A missing tool, package or browser leaves the affected check `not-run` or unavailable and the output incomplete; it is never reported as Pass.

## Maintainer checks

From this repository, use Node.js 22.14 or newer, npm, and PowerShell 7. The frontend itself needs none of these tools.

```shell
npm ci
npm run eval:lint
npm test
```

`eval:lint` validates the [twelve procedural Vally cases](evals/eagledesk-quests/eval.yaml) and the [author-only generated-playground suites](evals/generated-playground/README.md) without running agents. The procedural cases, and the twelve a generated output declares, are lint-only with no model entry: a lint pass, echoed text or a no-op run is never quest success or learner competency. `npm test` exercises safeguards and graders offline. The supported `npm run eval` entry **stops before model contact**: no trusted binding establishes the effective service/model and fallback for this executor. No environment switch enables it. Do not stage old fixtures or run a runner directly as a substitute.

To inspect a separately generated local output:

```powershell
$out = 'C:\path\to\your\local-output'
pwsh .github/skills/legacy-quest-formula/scripts/Test-QuestReadiness.ps1 -OutputPath $out
pwsh .github/skills/legacy-quest-formula/scripts/Test-QuestFlag.ps1 -OutputPath $out -Quest 1 -Flag '<local-clue-value>'
pwsh .github/skills/legacy-quest-formula/scripts/Test-QuestReadiness.ps1 -OutputPath $out -Quest 1
```

The [validation checkpoint](.github/skills/legacy-quest-formula/SKILL.md#checkpoint-4-static-validation-and-offline-observation) explains what these results mean. Missing provenance in an older output means origin unknown; do not reconstruct it to make a check pass.

Author regressions check the exact four-file boundary, self-contained links, retained safety/quest and minimum-system instructions, twelve-quest support coverage, agreement of the skill's run map, anchors and test ids with the checker and author run data, unique static grader names and checker behavior from an isolated pack. They do not prove that a new generation obeys the prompt or has adequate evidence behind its anchors. Historical suites that failed before executing probes provide no model-quality score. Counts reported from earlier runs belong to their own activity, prompt, revision and denominator; they are not pooled into a consistency or pass rate. Matched fresh-generation comparisons and native HVE walkthroughs need independently verified clean context and an approved use/route; the current live-evaluation entry remains disabled. Report artifact results, native workflow status, human approvals and runtime observations separately rather than claiming the checks guarantee a completed HVE lifecycle.

### Release receipt

No CI workflow runs these checks. Before calling a revision release-checked, run the existing commands from a clean checkout of that exact commit and record a receipt:

```shell
git rev-parse HEAD
git status --porcelain
node --version; npm --version; pwsh --version
npm ci
npm test
npm run eval:lint
npm run test:generated
```

Record the full head SHA and clean status, the tool versions, `@microsoft/vally-cli` and `playwright-core` versions from the lockfile, and pass, fail, skip and unavailable counts for each command, including the optional browser test that `npm run test:generated` skips unless `HVE_QUEST_TEST_CHROMIUM` names a trusted local Chromium. When an output was evaluated, add the composition [pack identity](evals/generated-playground/README.md#pack-identity-receipt). A skipped or unavailable check is not a pass, and any source change makes an earlier receipt describe only its own head.

The [MIT license](LICENSE) covers this software. Earlier versions credited 98.css (MIT) and FontStruction fonts by lou (CC BY-SA 3.0); those assets are not included in this instruction tree. Retain applicable third-party notices in any output that uses the corresponding components. The Flight 95 title card is original artwork drawn for this repository.

---

<p align="center"><sub>💾 It is now safe to close this README.</sub></p>

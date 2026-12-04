# System Design — Carbon Project Financing Gap Diagnostic

**Capstone:** Enabling Carbon Project Financing to Support Malaysia’s Carbon Market Development.  
**Status:** Phase 1 design independently reviewed under P1-02 on 4 December 2026; implementation verification and stakeholder validation remain pending.  
**Scope:** MVP only.  
**Reference:** `Md file AI.docx`, `architecture.md`, `questionnaire-spec.md` and the prototype now on `main`.

## 1. Purpose

Provide a consistent way for a Ministry of Economy policy officer to record evidence for one selected Malaysian carbon project, identify potential financing gaps and missing information, and prepare a summary for stakeholder validation.

The software organises case evidence. Establishing actual financing barriers, underlying causes, existing-support gaps and policy implications remains part of the officer’s research and stakeholder interviews.

Approval of the mockup confirms the screen direction and flow. It does not validate the questionnaire, diagnostic methodology or suggested actions.

## 2. Design baseline and boundaries

| Decision | MVP design |
| --- | --- |
| Primary user | Policy officer conducting a facilitated assessment |
| Evidence contributors | Developers, financiers and relevant stakeholders; no separate application accounts |
| Unit of work | One project assessment at a time |
| Interface | Professional English; responsive browser application |
| Processing | Local, deterministic TypeScript rules |
| Storage | Browser memory for the active session |
| Output | On-screen summary and browser print / save as PDF |
| Hosting | Static application on Vercel |
| Source | Existing GitHub repository |

No backend API, database, account management, uploads, external market data, AI assessments, financing transactions, project ranking or bankability certification is included.

## Delivery phases — agreed 1 December 2026

**Phase 1: Approach 1 — session-only MVP.** Complete and validate the approved assessment flow, deterministic diagnostics, editable follow-up actions and print/PDF output. Data remains in memory; refreshing or closing clears entries. No save/reopen controls, database or accounts are included.

Phase 1 is complete when:
- The questionnaire and rule wording have been agreed for pilot use, with untested assumptions labelled.
- Independent design/ticket and code reviews have been completed and findings addressed.
- Automated tests and the production build pass at the release commit.
- Real-browser checks cover navigation, validation, mobile layout, keyboard access and print output.
- The officer completes a task-based acceptance test and accepts the pilot release.
- Known limitations are documented and the deployed release is verified.

**Phase 2: Approach 2 — file save and reopen.** Begin after Phase 1 completion. Add user-initiated export and import of a structured assessment file, retaining the browser-based architecture. This is planned follow-on work, not implemented functionality.

Before Phase 2 coding, review a small design and ticket set covering a versioned file format, runtime validation, unsupported versions, malformed files, confirmation before replacing active work, evidence handling and regeneration of findings from imported answers. Imported findings must not be trusted as authoritative; recompute them under the applicable supported rules. Define how draft answers and edited follow-ups are preserved. No accounts, database or online storage are implied.



## 3. System context

The officer enters anonymised information obtained from interviews or documents. The application does not contact evidence contributors or verify their statements.

| Participant or service | Responsibility | Information exchanged |
| --- | --- | --- |
| Policy officer | Enter and review evidence; validate findings | Profile, answers, notes and proposed actions |
| Stakeholders | Explain project circumstances and challenge findings outside the app | Interview evidence and feedback |
| Browser application | Validate inputs, evaluate rules and render results | In-memory assessment data |
| GitHub | Store and review source and rule changes | Code, fictional examples and documentation |
| Vercel | Build and serve static application assets | Application files and normal hosting requests |
| Browser print service | User-initiated print or PDF saving | Rendered summary |

GitHub and Vercel are delivery infrastructure, not project-evidence repositories.

## 4. Component design

```mermaid
flowchart TD
    Views["Start, assessment and results"] --> State["Active assessment state"]
    Views --> Validation["Input validation"]
    State --> Validation
    Validation --> Engine["Diagnostic engine"]
    Config["Draft questions and rules"] --> Engine
    Engine --> Result["Result snapshot and findings"]
    Result --> Views
    Views --> Print["Print layout"]
```

| Component | Responsibility | Current prototype | Proposed refinement |
| --- | --- | --- | --- |
| Application controller | Navigation and state transitions | `src/App.tsx` | Extract views when improving maintainability |
| Profile form | Project context and conditional Other field | App helper | Reusable ProfileForm component |
| Questionnaire | Responses, evidence and applicability explanations | App section rendering | Reusable QuestionField component |
| Validation | Required fields and explanations | `validate` in `src/domain.ts` | Keep pure; strengthen boundary checks |
| Question configuration | IDs, dimensions, wording, help and suggested actions | P1-03: shared `src/config/questionnaire.ts`, `profile.ts` and `rules.ts` | P1-05 candidate captures versions and rule refs with result snapshots |
| Diagnostic engine | Map validated responses to findings | `evaluate` in domain module | Explicit rule IDs and typed finding categories |
| Follow-up reconciliation | Retain edits for unchanged finding identities | `reconcile` in domain module | Reconfirm applicability when evidence changes |
| Results | Snapshot, findings, missing information and answer record | App rendering | ResultsView and FindingCard |
| Printing | Print-specific layout and user print invocation | `src/styles.css` and `window.print()` | Verify long text and page breaks |

The initial architecture proposed context and a reducer. The prototype uses App-local React state. For one assessment, local state is sufficient; introduce a reducer only if it materially clarifies state transitions. Do not add global state infrastructure solely to match a folder diagram.

## 5. Screen and flow specification

| Screen / section | Input or action | Exit condition |
| --- | --- | --- |
| Start | Blank assessment or fictional example | Selection opens Profile |
| Profile | Reference, type, location, stage; optional obstacle | Required fields complete; Other described |
| Project readiness | PR-01–PR-05: costs, rights, approval status, methodology, verification pathway | Each question answered; required explanations complete |
| Revenue certainty | Issuance timing, revenue assumptions, sales approach | Same validation |
| Risk allocation | Material risks and responsibilities | Same validation |
| Financing structure | FS-01–FS-04: funding amount, timing, sources, returns | Same validation |
| Review | All recorded answers; links to edit | Entire assessment valid before generation |
| Results | Findings, missing information, proposed actions and parties | Edit, print or clear |

Back navigation retains work. Continuing validates the active section. Generating validates the entire assessment again. Replacing or clearing work requires confirmation.

The progress indicator shows location; it does not calculate project readiness. The 14-question wording, helper interpretations, evidence prompts, assessor instructions, action prefixes and profile options are specified in questionnaire-spec.md. P1-03 must expose these through existing form/review/results views without adding screens.

## 6. State transitions

```mermaid
stateDiagram-v2
    [*] --> Start
    Start --> Editing: Begin blank or example
    Editing --> Review: Complete sections
    Review --> Editing: Edit inputs
    Review --> Results: Validate and generate
    Results --> Review: Edit answers
    Editing --> Start: Confirm clear
    Review --> Start: Confirm clear
    Results --> Start: Confirm clear
```

On profile, answer or evidence edits after generation:
- Preserve the current draft inputs.
- Compare all recorded profile fields, responses, notes, applicability reasons and the fictional marker with the previous successful snapshot. Mark the result stale while they differ; reverting edits to identical content restores current status.
- Require regeneration before presenting a changed-input result as current.

P1-07 catches validation/preparation/reconciliation exceptions without rendering or logging their details. A failed attempt leaves the draft, previous result, timestamp and follow-up edits untouched. Static feedback offers Retry generation, Edit assessment and, when available, View previous summary. A stale previous summary shows a banner and has app printing disabled; an unchanged previous summary remains usable. The data-diagnostic-status marker exposes incomplete/current/stale state for P1-09. This marker is not a claim that native stale/unfinished print safeguards have been browser-verified.

Back from the profile to Start retains an active session and offers Resume assessment. Replacement confirmation includes active sessions, prior results and follow-ups; cancellation returns without changing any of them. Confirmed clearing resets all session state. A fresh component mount starts blank, without browser storage; actual browser refresh checks remain part of later browser verification.

Editing proposed actions or parties does not rerun diagnostic rules. These edits belong to the follow-up discussion, not the evidence-based classification.

Refreshing or closing the page loses active work. The application must explain this before users begin. Browser print commands outside the application cannot be blocked. For start, unfinished, stale or failed-without-current-result states, print only a clear “No current diagnostic summary” notice, with no partial form or outdated findings. A still-valid prior result may remain available after a failed regeneration if its inputs are unchanged; if inputs changed, mark it stale and apply the notice. P1-09 verifies these paths.

## 7. Logical data model

These are in-memory objects, not database tables.

| Object | Fields / contents | Relationship |
| --- | --- | --- |
| ProjectProfile | Reference, type, Other description, location, development stage, reported obstacle | One per assessment |
| Question | Stable ID, dimension, prompt, help, suggested action | One answer per configured question |
| Answer | Response, evidence note, applicability explanation | Indexed by question ID |
| Assessment | Profile, answers, fictional marker | Source for generation |
| Finding | Stable ID, copied question/answer, category code/display label, stored rule ID/response code, explanation and action/party defaults | Zero or one per question under draft rules |
| FollowUp | Proposed action and responsible party | Indexed by finding ID |
| DiagnosticResult | Frozen input snapshot, complete answer records, findings, section names, ISO generation time, questionnaire/rule versions | One current result |

### Identity and versioning

P1-05 uses the approved PR/RC/RA/FS question IDs and pilot-draft-2 constants. Finding IDs are `{questionId}:{category}` with category codes `incomplete-element`, `potential-gap` and `missing-information`; the `kind` field is a separate presentation label. Each generated answer/finding stores its rule reference and lowercase response code. Generation stores both versions, ISO time, input snapshot, copied question/answer records and section names; all generated objects are deeply frozen. Results do not recompute historical rule IDs, action defaults or wording from the live configuration.

Approved target: use `pilot-draft-2` questionnaire and rule constants from questionnaire-spec.md. Finding identity is `{questionId}:{findingKind}`; rule identity is `pilot-draft-2/{questionId}/{responseCode}`. Display labels remain Yes/Partly/No/Unknown/Not applicable, mapped explicitly to the specified lowercase response codes. P1-03 centralises configuration; P1-05 captures versions in the immutable result snapshot. A rule or question meaning change must increment the relevant version. Do not reuse a question ID for a different diagnostic concept.

The result snapshot remains independent of later input/configuration edits. Follow-up edits are separate and may be included in print output. Historical finding IDs used response labels (`questionId:answerValue`); the P1-05 technical identity change does not alter the approved question/rule meaning or versions. There is no saved-assessment import or migration in Phase 1. Existing printed reports are not reinterpreted.

`createDiagnosticResult(assessment, generatedAt)` validates the whole cloned assessment, prepares all complete records/findings, then returns the immutable result. App prepares follow-ups before publishing either result or follow-up state. A blank/invalid answer or failed preparation cannot become a partial successful result. Recoverable exception messaging and retry remain P1-07 work.

### Proposed evidence refinement — not implemented

Current evidence is one optional text note. If interviews show that structured traceability is necessary, consider separate source type, anonymised source reference, source date and evidence summary fields. This is a design option, not a committed feature.

## 8. Diagnostic processing

### Input contract

`validate(assessment, optionalSection)` returns field-keyed errors. An empty error collection allows progression.

`evaluate(validAssessment)` returns findings without changing inputs or making network requests. Validation failure prevents a result.

`reconcile(findings, previousFollowUps, previousSnapshot, nextSnapshot)` (or an equivalent pure helper) returns current follow-ups, removing obsolete identities and marking retained edits for review when context changes. The P1-06 candidate implements this four-argument contract, accepting undefined for the previous snapshot only when none exists.

### Interpretation rules

| Response | Classification | Interpretation |
| --- | --- | --- |
| Yes | No finding for that question | Self-reported completion; evidence is not independently verified |
| Partly | Incomplete element | Establish what is unresolved and whether it affects financing |
| No | Potential gap requiring validation | Reported absence does not prove a financing barrier or its cause |
| Unknown | Missing information | Obtain information before concluding whether a gap exists |
| Not applicable | Excluded from findings | Display the user’s explanation in the full record |
| Blank | Validation error | Prompt for a response; never silently substitute Unknown |

An empty evidence note must display “No supporting evidence recorded.” It must not silently alter the recorded answer.

A summary with no flagged gaps must explain that this does not establish investment readiness. An all-Unknown assessment must show missing information without implying either readiness or confirmed barriers.

### Example — fictional

| Input | Output | Appropriate follow-up |
| --- | --- | --- |
| Cost estimate = Partly; verification cost unclear | Incomplete element | Clarify omitted costs |
| Issuance timing = Unknown | Missing information | Obtain the expected timeline and assumptions |
| Funding sources = No | Potential gap requiring validation | Establish whether this is delaying progress and why |

### Interpretation limits

The tool must not infer lender rejection, commercial viability, legal compliance, credit eligibility, systemic failure or a need for government support from these responses.

A confirmed barrier requires evidence about an actual stalled financing step and stakeholder validation. The MVP has no “confirmed barrier” status or automated root-cause analysis.

## 9. Validation and error handling

Already present:
- Required profile fields.
- Conditional Other description.
- An answer for every configured question.
- A reason for Not applicable.
- Field-level messages and an error summary.
- Full-assessment validation before generation.

P1-04 implemented and independently reviewed hardening:
- Runtime response values and profile options are checked against the approved sets.
- Approved reference/Other/location/obstacle/note/reason limits are applied with raw JavaScript length. Required text rejects whitespace-only values without rewriting stored entries.
- Over-limit entries remain editable and untruncated; associated field errors and counts identify the required correction. Hidden conditional values are retained and validated only when active.

Remaining hardening before a broader pilot:
- P1-06 candidate: validateFollowUps applies action/party limits and blocks acknowledgement/app printing while any current proposal is invalid. A data-follow-up-validity marker and print-only correction notice suppress diagnostic content during native printing of invalid proposals; P1-09 still verifies actual browser output.
- P1-07 implemented: catch unexpected validation, result preparation and reconciliation failures; retain all previous work and show static retry/edit feedback without falsely claiming success.
- Keep assessment content out of error logs.
- Publish a generated snapshot and reconciled follow-ups together only after all preparation succeeds. On initial failure keep the draft and show retry/edit feedback. On regeneration failure preserve the draft, previous snapshot and action edits, marking the result stale only if inputs changed. Do not present partial findings as a successful result.

There is no server validation because there is no server processing. Browser validation supports a research workflow; it cannot provide authoritative fraud prevention or trusted certification.

## 10. Follow-up and evidence integrity

P1-06 candidate behaviour retains edited action/party text when the finding ID remains unchanged, removes resolved/reclassified entries and uses fresh unflagged defaults for new findings. It compares against the previous successful generation snapshot; if a retained entry has no previous snapshot it is conservatively flagged.

Implemented in the P1-06 candidate: for the same finding identity, preserve the action and party. Compare the question’s note and applicability reason, all profile fields and the fictional marker against the previous successful result snapshot; a change marks the retained action “Review after evidence change”. Any profile/fictional change marks all retained actions. New or reclassified findings use fresh suggestions.

The candidate stores a `needsReview` flag per follow-up. Repeated regeneration without further edits must retain an unacknowledged flag. A “Reviewed against current evidence” control explicitly clears it; editing text alone does not. A subsequent context change sets it again. Unresolved flags do not block printing, but must appear with their actions in the output. Validate edited action and party limits before acknowledging or printing; retain invalid text and provide field errors. The P1-06 candidate provides a native-print correction notice and hides assessment content for invalid follow-ups. P1-09 verifies the actual browser output and the additional unfinished/stale states.

Proposed actions and parties are suggestions for discussion. An editable party name does not assign institutional responsibility or send a referral.

## 11. Privacy, access and trust boundaries

- Keep project content in browser memory only.
- Do not place assessment data in URLs, source code, demonstration data, analytics or logs.
- Display user notes as escaped text, not executable HTML.
- Use anonymised case references during the pilot.
- No application API keys or secrets are required.
- Do not claim that session-only processing verifies the accuracy of inputs.
- Vercel deployment protection controls access to a deployment; it is separate from application accounts.
- Preserve hosting access settings unless the user requests a change.

Vercel can serve platform feedback scripts and collect normal hosting metadata. Before a real-evidence pilot, review enabled platform instrumentation and confirm it does not capture assessment content. “No app data submission” is not a guarantee about browser extensions or hosting-platform tooling.

The public repository must hold code and fictional data only. A PDF saved by the user becomes a separate copy for the user to handle appropriately.

## 12. Output and accessibility

The summary includes the profile, generated date, fictional marker where applicable, grouped potential gaps/incomplete elements, separate missing information, answer/evidence traceability, proposed actions and a complete answer record.

Use labels, fieldsets, keyboard focus, clear error messages and text alongside colours. The screen must work at narrow widths.

Print output must include full notes, applicability reasons, follow-up edits and version information, while hiding navigation and form controls. Verify multi-page output and long text in a real browser.

Required statement:

> This diagnostic organises reported financing gaps for discussion. Findings require stakeholder validation.

## 13. Hosting and release design

| Concern | Design |
| --- | --- |
| Source repository | `hidayuhashim/brief-carbon-project-financing` |
| Integration branch | `main`; prototype and specification merged via PR #2 |
| Build | `npm ci`, `npm test`, `npm run build` |
| Build output | `dist` |
| Runtime | Static React application; rules execute in the browser |
| API routes / database | None |
| Environment variables | None required by the application |
| Preview | Git-connected Vercel deployment |
| Production | Release only after agreed checks and review |
| Recovery | Restore a known working deployment; session data cannot be recovered |

The preview deployment for commit `ca66513` was verified READY, and the HTML and JavaScript assets were fetched successfully. This is deployment evidence, not proof of visual correctness in every browser.

PR #2 merged the existing prototype, design and specification into main at user request (merge commit `883c18b6f3fa901ad39248f86389fe2e2ed50d2c`). This did not complete independent code review or pilot acceptance. P1-11A must review the historical prototype diff from `c3d302c359ae2d9ec978bcf444589ac8767c35c3` to `ca665131c9b764df5ece1db1b3c6e733dba68662`, then changes from that prototype commit to its candidate commit. Do not compare the already-merged prototype with current main and conclude there was no code to review.

## 14. Verification and definition of done

Recorded prototype evidence:
- TypeScript checking and the production build passed.
- Six diagnostic tests and five UI interaction tests passed.
- UI tests cover the fictional journey, profile validation, applicability reasons, edit/regenerate behaviour, retained follow-ups, print invocation and cancelling clear.

These UI tests use a simulated DOM. They do not establish real-browser rendering, mobile layout or printed pagination.

Before calling the pilot implementation complete:
1. Use the officer-approved questionnaire and action wording in questionnaire-spec.md; do not request repeat approval of unchanged content. Material methodology revisions require separate agreement and stakeholder validation.
2. Test blank, fictional, all-Yes, all-Unknown and Not applicable journeys.
3. Verify resolved and reclassified findings remove obsolete actions.
4. Check keyboard navigation, mobile layout, long text and actual print output.
5. Obtain a different model’s review of the ticket and raw code diff; address findings.
6. Validate the deployed flow at the intended release commit.
7. Record known limitations and user feedback.

## 15. Capstone validation outside the software

For selected project cases, the officer should:
1. Identify the actual financing milestone that stalled.
2. Link the reported issue to documents or interview evidence.
3. Validate the issue and possible causes with relevant stakeholders.
4. Review existing commercial solutions and public support.
5. Distinguish project-specific commercial issues from potentially recurring policy or institutional issues.
6. Recommend action only when the evidence supports it.

The MVP supplies a consistent case summary to support these steps. It does not replace them.

## 16. Open decisions

| Decision | Current recommendation / assumption |
| --- | --- |
| Storage approach | Agreed: session-only in Phase 1; file save/reopen in Phase 2 after Phase 1 completion |
| Questionnaire status | 14-question pilot wording/limits officer-approved; independent design review recorded in docs/ticket-02-review.md; stakeholder validation remains pending |
| Structured evidence fields needed? | Test the current note field before expanding |
| Retain actions after evidence changes? | P1-06 candidate implements section 10 review flags, acknowledgement and limits; independent review recorded in docs/ticket-06-implementation.md |
| Record confirmed barriers or intervention types? | Keep in officer-led analysis unless scope is explicitly expanded |
| Release audience | Confirm intended reviewers and stakeholder access |
| Production readiness | Independent review and real-browser checks remain open |

## 17. Relationship to other project documents

- The brief defines the purpose and scope.
- `architecture.md` records the initial technical blueprint.
- This draft explains the system behaviour and explicitly distinguishes existing implementation from proposed refinements.
- Tickets define individual changes and acceptance checks.
- questionnaire-spec.md is authoritative for approved question wording, response mapping, profile options and limits.
- docs/ticket-02-review.md records the independent review and dispositions. The original brief is retained as the source artifact; subsequent approved decisions in the specification and design refine its illustrative questions without expanding scope.

# Phase 1 completion tickets

Status: P1-01 specification and P1-02 independent design review complete on 4 December 2026; dispositions are in docs/ticket-02-review.md. P1-03 implementation and independent review complete; P1-04 implementation and independent review complete; P1-05 implementation and independent review complete; P1-06 implementation and independent review complete; P1-07 implementation and independent review complete; P1-08 and later work remain open. These are work items in this document, not GitHub Issues.

## Count and scope

**13 work items** to complete the session-only MVP from the existing prototype: two requirements/design tickets, eight implementation or verification tickets, separate independent software review and officer acceptance items (P1-11A and P1-11B), and one release ticket. P1-11 was split during P1-02; other ticket numbers are retained. This is an initial estimate; split or add focused remediation tickets when review finds work that cannot fit one small change. Do not rebuild completed functionality just to satisfy a ticket.

Phase 2 file save/reopen begins only after Phase 1 completion and is excluded from this count. No database, accounts, AI assessment or scoring is added.

Existing evidence: the approved mockup and full flow exist; commit ca66513 passed TypeScript checking, production build and 11 tests. Those tests include a simulated DOM, not real-browser visual or print verification. A Vercel preview was confirmed READY. Independent reviews and task-based user acceptance remain open.

## Workflow for every ticket

Before implementation, a different model reviews the ticket against the actual brief and design. Work on a small branch from the agreed integration baseline. Reuse existing code when it satisfies acceptance criteria. Run proportionate tests covering meaningful success and failure cases. Give a different model the raw diff and ticket, resolve findings, then merge only after the definition of done is met. Retrospective review of the original prototype is explicitly covered by P1-11A; it does not replace reviews of new work.

Each implementation ticket targets one focused session (roughly under an hour where feasible), excluding human review and acceptance wait time. P1-02 must split tickets that prove larger. Optional component extraction is not a separate requirement unless it supports a concrete fix.

The P1-02 prerequisite is the officer-approved P1-01 artifact, not a claim that P1-01 had already passed its independent review. P1-02 supplies that outstanding specification review, avoiding a circular gate. User-directed PR #2 merged the prototype before the planned review; that merge does not satisfy any outstanding review, verification or pilot-acceptance gate.

## Ordered overview

| ID | Outcome | Depends on |
| --- | --- | --- |
| P1-01 | Agree the pilot questionnaire and rule wording | None |
| P1-02 | Independently review and align the design and tickets | P1-01 |
| P1-03 | Implement the approved versioned question configuration | P1-02 |
| P1-04 | Strengthen input validation | P1-03 |
| P1-05 | Make generated findings and result snapshots traceable | P1-03, P1-04 |
| P1-06 | Reconcile follow-ups when evidence changes | P1-05 |
| P1-07 | Handle generation errors and protect session state | P1-04, P1-05 |
| P1-08 | Verify and fix keyboard and narrow-screen use | P1-06, P1-07 |
| P1-09 | Verify and fix the printable summary | P1-06, P1-08 |
| P1-10 | Review application privacy and release behaviour | P1-07 |
| P1-11A | Independently review software and resolve findings | P1-03 through P1-10 |
| P1-11B | Run officer task-based acceptance | P1-11A |
| P1-12 | Release and verify the Phase 1 pilot | P1-11B accepted |

## P1-01 — Agree the pilot questionnaire and rule wording

**Baseline:** Complete: specification and field limits approved by the officer on 1 December 2026; independent specification review closed under P1-02 on 4 December 2026. See `questionnaire-spec.md` and `docs/ticket-02-review.md`. Stakeholder validation remains pending.  
**Dependencies:** None.  
**Outcome:** The officer has one explicit pilot questionnaire to approve.

### Acceptance criteria

- [x] List every question with a stable ID, dimension, evidence prompt, five answers, interpretation and suggested action. See questionnaire-spec.md (14 questions).
- [x] Review the existing 11 questions; identify any compound questions and either split them or record why they remain usable. Rights, methodology and funding questions split; retained aggregates justified in the specification.
- [x] Record officer agreement for pilot use; label stakeholder validation as pending rather than claiming the method is proven. Approval recorded on 1 December 2026; stakeholder validation remains pending.
- [x] Agree profile options and practical field-length limits. Covered by officer approval of questionnaire-spec.md.

**Out of scope:** Question/rule specification only; no implementation or new diagnostic dimensions.  
**Data touched:** Draft configuration and documents.  
**Risk:** Unsupported wording could turn an information gap into a claimed financing barrier.

**Required closure evidence:** ticket review; relevant tests/checks; raw diff review and disposition (for code changes); commit or document reference. Until recorded, the ticket is not complete.

## P1-02 — Independently review and align the design and tickets

**Scope approval:** Approved by the officer on 4 December 2026, with an instruction to merge into main. The ticket definition was already included in main by PR #2. This approval authorises the review work; it does not establish that the review has been performed.  
**Baseline:** Complete on 4 December 2026. Separate gpt-6.2-astra reviewer approved closure after inspecting source documents and the raw alignment diff; R01–R08 resolved. See `docs/ticket-02-review.md`.  
**Dependencies:** Officer-approved P1-01 specification; this ticket provides its outstanding independent review.  
**Outcome:** A different model challenges the requirements before further implementation.

### Acceptance criteria

- [x] Reviewer receives the brief, architecture, system design and this ticket set directly.
- [x] Record contradictions, missing failure paths, scope changes and acceptance gaps; resolve each finding.
- [x] Align documents with session-only scope, App-local state and the approved questionnaire.
- [x] If a ticket is too large for one focused change, split it and update dependencies before coding.

**Out of scope:** Design and ticket review; not retrospective certification of the existing code.  
**Data touched:** Documents only.  
**Risk:** A correct implementation of the wrong requirement still fails the task.

**Required closure evidence:** ticket review; relevant tests/checks; raw diff review and disposition (for code changes); commit or document reference. Until recorded, the ticket is not complete.

## P1-03 — Implement the approved versioned question configuration

**Baseline:** Complete on 4 December 2026: 14-question configuration implemented, all 16 tests and production build passed, independent ticket/raw-diff review approved. See docs/ticket-03-implementation.md. Deployment verification is separate.  
**Dependencies:** P1-02.  
**Outcome:** The form and diagnostic engine use the same approved pilot configuration.

### Acceptance criteria

- [x] Move all 14 approved questions, choices, assessor guidance and profile options into clearly named configuration modules; render each question’s evidence prompt and row-specific interpretation using the existing views. Preserve exact approved wording and prevent silent copying of legacy compound answers.
- [x] Centralise questionnaire and rule version constants (`pilot-draft-2`); wire UI/engine to the same configuration. P1-05 stores these constants in generated result snapshots.
- [x] Preserve question identities; document any semantic ID or version changes.
- [x] Update the fictional example with independent answers to split questions. Check 14 unique IDs, 5/3/2/4 dimension counts, answer-slot coverage, five response codes and parity with the approved matrix. Check exact explanation templates, response-specific action prefixes and “To be discussed” default party are available to the engine.

**Out of scope:** No new UI design, scoring, AI or persistence.  
**Data touched:** Question definitions, rule references and fictional answers.  
**Risk:** Mismatched versions could make printed findings untraceable.

**Required closure evidence:** ticket review; relevant tests/checks; raw diff review and disposition (for code changes); commit or document reference. Until recorded, the ticket is not complete.

## P1-04 — Strengthen input validation

**Baseline:** Complete on 4 December 2026: approved assessment-field limits and runtime option validation implemented; all 35 tests and strict TypeScript/production build passed; independent raw-diff review approved. See docs/ticket-04-implementation.md. Ready for merge; preview verification is separate.  
**Dependencies:** P1-03.  
**Outcome:** The officer receives clear feedback for invalid or incomplete inputs.

### Acceptance criteria

- [x] Reject unsupported response values and profile options, not only empty strings.
- [x] Apply P1-01 profile, evidence and applicability limits without silently truncating entries; test at and over each limit using JavaScript string length. P1-06 owns limits for editable actions/parties.
- [x] Keep Unknown valid, distinguish blank answers, and require a Not applicable explanation.
- [x] Display actionable field errors and retain user input after a failure; test allowed and rejected cases.

**Out of scope:** No server validation, imports or storage.  
**Data touched:** In-memory profile and answers.  
**Risk:** Over-strict checks could prevent legitimate Unknown or Not applicable answers.

**Required closure evidence:** ticket review; relevant tests/checks; raw diff review and disposition (for code changes); commit or document reference. Until recorded, the ticket is not complete.

## P1-05 — Make generated findings and result snapshots traceable

**Baseline:** Complete on 4 December 2026: immutable versioned results and traceable findings implemented; all 47 tests and strict TypeScript/production build passed; independent ticket/raw-diff review approved with no findings. See docs/ticket-05-implementation.md. Ready for merge; preview verification is separate.  
**Dependencies:** P1-03, P1-04.  
**Outcome:** Every result accurately reflects the inputs and rule version used to generate it.

### Acceptance criteria

- [x] Use explicit categories, exact explanation templates and response-specific suggested-action prefixes from approved configuration; default proposed party to “To be discussed”. Test traceability to question, response, evidence and `pilot-draft-2/{questionId}/{responseCode}` separately from stable finding identity `{questionId}:{findingKind}`.
- [x] Snapshot inputs, generation date and both versions at successful generation; later edits do not mutate that snapshot. Render complete answer/evidence records from the snapshot, including Yes with its optional evidence/self-reported status and Not applicable with its required reason. Partial findings never become a successful result.
- [x] Cover all-Yes, all-Unknown, mixed, blank and Not applicable cases with meaningful tests.
- [x] A No answer remains a potential gap; no score, bankability label or automatic government response is introduced.

**Out of scope:** No confirmed-barrier workflow, financial appraisal or policy recommendation engine.  
**Data touched:** Assessment snapshot and generated findings.  
**Risk:** Stale or over-interpreted results could misrepresent case evidence.

**Required closure evidence:** ticket review; relevant tests/checks; raw diff review and disposition (for code changes); commit or document reference. Until recorded, the ticket is not complete.

## P1-06 — Reconcile follow-ups when evidence changes

**Baseline:** Complete on 4 December 2026: snapshot-based follow-up reconciliation, sticky acknowledgement and approved action/party limits implemented; all 68 tests and strict TypeScript/production build passed; independent review approved with no findings. See docs/ticket-06-implementation.md. Ready for merge; preview verification is separate.  
**Dependencies:** P1-05.  
**Outcome:** The officer can see when a retained proposed action needs reconsideration.

### Acceptance criteria

- [x] Remove follow-ups for resolved or reclassified findings.
- [x] Retain edits for unchanged findings.
- [x] Compare each retained finding’s note/reason plus all profile fields and fictional marker with the previous successful snapshot; context changes set a visible, sticky review flag. Repeated regeneration does not clear the flag. An explicit “Reviewed against current evidence” acknowledgement clears it; later context changes set it again. Editing action text alone is not acknowledgement.
- [x] Apply approved 2,000-character action and 200-character party limits; preserve invalid input, show field errors, and block acknowledgement and app printing until corrected. Tell P1-09’s browser print path when follow-ups are invalid. Unacknowledged review flags may print but remain visible.
- [x] Include review status in the printed result and test the unchanged, changed, resolved and reclassified cases.

**Out of scope:** No institutional assignments, referrals or notifications.  
**Data touched:** Follow-up edits and evidence comparison state.  
**Risk:** A retained action may no longer fit changed evidence.

**Required closure evidence:** ticket review; relevant tests/checks; raw diff review and disposition (for code changes); commit or document reference. Until recorded, the ticket is not complete.

## P1-07 — Handle generation errors and protect session state

**Baseline:** Complete on 4 December 2026: recoverable generation failures, content-based stale detection and protected session navigation implemented; 79 tests and strict TypeScript/production build passed; independent raw-diff review approved. See docs/ticket-07-implementation.md. Ready for merge; preview verification is separate.  
**Dependencies:** P1-04, P1-05.  
**Outcome:** A generation failure does not erase work or display a false success.

### Acceptance criteria

- [x] Catch unexpected generation failures with a helpful retry/edit message.
- [x] On initial or regeneration failure, retain draft inputs, prior successful result and all follow-up edits; show retry/edit actions and no success message. An unchanged prior result remains valid, but changed inputs mark it stale. Inject failures before evaluation and during result preparation to test atomic publication.
- [x] Verify clear and replacement require confirmation and cancellation preserves all work.
- [x] Verify navigation preserves answers and refresh starts a new session; never log case content.

**Out of scope:** No autosave or session restoration.  
**Data touched:** In-memory draft, result and navigation state.  
**Risk:** A silent failure or lost work could undermine interviews.

**Required closure evidence:** ticket review; relevant tests/checks; raw diff review and disposition (for code changes); commit or document reference. Until recorded, the ticket is not complete.

## P1-08 — Verify and fix keyboard and narrow-screen use

**Baseline:** Completed; actual Chromium checks and independent review are recorded in docs/ticket-08-implementation.md.
**Dependencies:** P1-06, P1-07.  
**Outcome:** The approved flow is usable on a laptop, narrow screen and keyboard.

### Acceptance criteria

- [x] Check a real desktop browser and a 390px viewport; no horizontal overflow or inaccessible controls.
- [x] Complete the flow with the keyboard; verify labels, focus movement, inline errors/error summary, radio navigation and follow-up acknowledgement. Verify the session-only warning appears before starting and near the form.
- [x] Retain text labels alongside colours and fictional-example markers.
- [x] Fix only demonstrated usability defects; record browser and viewport evidence.

**Out of scope:** No visual redesign or global-state refactor solely for folder structure.  
**Data touched:** UI controls and CSS; no new project fields.  
**Risk:** Simulated DOM tests do not prove browser layout or keyboard usability.

**Required closure evidence:** ticket review; relevant tests/checks; raw diff review and disposition (for code changes); commit or document reference. Until recorded, the ticket is not complete.

## P1-09 — Verify and fix the printable summary

**Baseline:** Implementation and actual Chromium PDF checks reviewed. Native print-preview observation remains open; see docs/ticket-09-implementation.md.
**Dependencies:** P1-06, P1-08.  
**Outcome:** The officer can print a complete readable summary.

### Acceptance criteria

- [ ] Check an actual browser print preview with multi-page and long-note examples.
- [ ] Include all answers, evidence, applicability reasons, actions, review status, date, versions and validation disclaimer.
- [ ] Hide editing/navigation controls and avoid clipped or missing text.
- [ ] The app print action is unavailable for start/incomplete/stale/failed-without-current-result states and disabled for invalid follow-ups. Browser shortcuts in those no-current-result states print only “No current diagnostic summary”, without partial inputs or old findings; invalid follow-ups print a correction notice, not a completed summary. A valid prior result after unchanged-input failure may print. Test long notes at approved limits and a visible fictional marker and unresolved action-review flags.

**Out of scope:** No PDF service or assessment-file export.  
**Data touched:** Rendered result and print CSS.  
**Risk:** Clipped evidence or stale output may mislead readers.

**Required closure evidence:** ticket review; relevant tests/checks; raw diff review and disposition (for code changes); commit or document reference. Until recorded, the ticket is not complete.

## P1-10 — Review application privacy and release behaviour

**Baseline:** Session-only design exists; verification pending.  
**Dependencies:** P1-07.  
**Outcome:** The implementation matches its statement about case-data handling.

### Acceptance criteria

- [ ] Using fictional inputs, inspect network requests and browser storage; case content is absent from app requests, URLs, logs and persistence.
- [ ] Inspect enabled Vercel feedback or instrumentation and resolve case-content capture before real-evidence use.
- [ ] Verify displayed notes remain inert text and no credentials or real case evidence are bundled.
- [ ] Record findings; preserve access settings unless a change is requested. Do not claim guarantees about browser extensions.

**Out of scope:** No accounts, backend, broad security platform or access-policy change.  
**Data touched:** Source, build output and platform configuration inspection.  
**Risk:** Platform instrumentation may differ from the application’s own behaviour.

**Required closure evidence:** ticket review; relevant tests/checks; raw diff review and disposition (for code changes); commit or document reference. Until recorded, the ticket is not complete.

## P1-11A — Independently review software and resolve findings

**Baseline:** Not started; split from P1-11 during P1-02.  
**Dependencies:** P1-03 through P1-10.  
**Outcome:** The existing prototype and subsequent changes receive independent software review.

### Acceptance criteria

- [ ] A different model receives the original mockup ticket and raw historical diff: `c3d302c359ae2d9ec978bcf444589ac8767c35c3` to `ca665131c9b764df5ece1db1b3c6e733dba68662`, then the diff from that prototype commit to the candidate commit. Do not use current main as the original baseline.
- [ ] Record and resolve findings. Split substantial remediation into focused tickets and rerun affected checks/review before closure.
- [ ] Run tests and production build at the candidate commit; record exact commit and results.

**Out of scope:** Officer acceptance or methodological validation.  
**Data touched:** Software review evidence and bounded fixes using fictional data.  
**Risk:** An already-merged baseline can hide the original code from review.

**Required closure evidence:** Independent review and dispositions, immutable comparison refs, checks and exact candidate commit. P1-11B cannot begin until this is complete.

## P1-11B — Run officer task-based acceptance

**Baseline:** Not started; split from P1-11 during P1-02.  
**Dependencies:** P1-11A complete.  
**Outcome:** The officer verifies the reviewed software supports the intended task.

### Acceptance criteria

- [ ] The officer completes blank and fictional scenarios, edits evidence, distinguishes Unknown from gaps, reviews retained actions and prints a summary at the reviewed candidate commit.
- [ ] Record task completion, confusion and defects. Return blockers to focused remediation and independent review; repeat affected acceptance tasks after fixes.
- [ ] Obtain explicit pilot software acceptance from the officer. Record methodology assumptions and stakeholder validation separately; do not fabricate human acceptance.

**Out of scope:** A claim that software acceptance proves financing adequacy or validates the methodology.  
**Data touched:** Acceptance notes using fictional/anonymised inputs.  
**Risk:** Mockup approval is not task-based software acceptance.

**Required closure evidence:** Recorded task outcomes and explicit officer acceptance at an identified candidate commit. Await officer input when this ticket is reached; it is not required for P1-02 closure.

## P1-12 — Release and verify the Phase 1 pilot

**Baseline:** Preview already exists; pilot release pending.  
**Dependencies:** P1-11B accepted.  
**Outcome:** The accepted Phase 1 build is available at the intended Vercel URL.

### Acceptance criteria

- [ ] Confirm target project, audience, release environment and exact reviewed commit.
- [ ] Resolve independent reviews before merge; retain a known working deployment for recovery.
- [ ] Deploy the accepted commit, wait for READY and run blank/fictional generation, edit/regenerate and print smoke checks on the intended release URL. A failed deployment or smoke check stops pilot completion: record the failed commit/URL and restore the known working deployment when needed, verifying recovery. Retain accepted source for a bounded fix and repeat review/checks.
- [ ] Keep release to fictional inputs if assessment-content capture remains unresolved under P1-10; preserve existing audience settings. READY alone never closes release acceptance.
- [ ] Record URL, commit, checks and known session-only limitations; mark Phase 1 complete only when acceptance and verification evidence are recorded.

**Out of scope:** No Phase 2 save/reopen, database, accounts or paid additions.  
**Data touched:** Reviewed source and Vercel deployment metadata.  
**Risk:** A successful build alone does not show that the deployed flow works.

**Required closure evidence:** ticket review; relevant tests/checks; raw diff review and disposition (for code changes); commit or document reference. Until recorded, the ticket is not complete.

## First action

P1-02 is complete; independent review and dispositions are confirmed in docs/ticket-02-review.md. P1-03 is also complete. P1-04 is also complete. P1-05 is also complete. P1-06 is also complete. P1-07 is also complete. P1-08 is also complete; actual-browser keyboard/layout evidence and independent review are recorded in docs/ticket-08-implementation.md. P1-09 print guards and actual Chromium PDF checks are implemented and independently reviewed; the native print-preview observation remains open in docs/ticket-09-implementation.md. Stakeholder validation remains separate from software implementation; real-evidence release and officer acceptance gates remain open.

## Phase 2 handoff

After P1-12, separately design and review the structured assessment file format, export, import validation, supported versions, replacement confirmation and regeneration behaviour. No save/reopen code is included in Phase 1 tickets.

# Phase 1 completion tickets

Status: Draft for independent ticket review. These are work items in this document, not yet GitHub Issues.

## Count and scope

**12 proposed tickets** to complete the session-only MVP from the existing prototype: two requirements/design tickets, eight implementation or verification tickets, one independent review/acceptance ticket, and one release ticket. This is an initial estimate; split or add focused remediation tickets when review finds work that cannot fit one small change. Do not rebuild completed functionality just to satisfy a ticket.

Phase 2 file save/reopen begins only after Phase 1 completion and is excluded from this count. No database, accounts, AI assessment or scoring is added.

Existing evidence: the approved mockup and full flow exist; commit ca66513 passed TypeScript checking, production build and 11 tests. Those tests include a simulated DOM, not real-browser visual or print verification. A Vercel preview was confirmed READY. Independent reviews and task-based user acceptance remain open.

## Workflow for every ticket

Before implementation, a different model reviews the ticket against the actual brief and design. Work on a small branch from the agreed integration baseline. Reuse existing code when it satisfies acceptance criteria. Run proportionate tests covering meaningful success and failure cases. Give a different model the raw diff and ticket, resolve findings, then merge only after the definition of done is met. Retrospective review of the original prototype is explicitly covered by P1-11; it does not replace reviews of new work.

Each implementation ticket targets one focused session (roughly under an hour where feasible), excluding human review and acceptance wait time. P1-02 must split tickets that prove larger. Optional component extraction is not a separate requirement unless it supports a concrete fix.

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
| P1-08 | Verify and fix keyboard and narrow-screen use | P1-07 |
| P1-09 | Verify and fix the printable summary | P1-06, P1-08 |
| P1-10 | Review application privacy and release behaviour | P1-07 |
| P1-11 | Independently review the existing prototype and run acceptance testing | P1-03 through P1-10 |
| P1-12 | Release and verify the Phase 1 pilot | P1-11 accepted |

## P1-01 — Agree the pilot questionnaire and rule wording

**Baseline:** Specification and field limits approved by the officer on 1 December 2026; independent review pending. See `questionnaire-spec.md`.  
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
**Baseline:** Scope approved; independent review not started.  
**Dependencies:** P1-01.  
**Outcome:** A different model challenges the requirements before further implementation.

### Acceptance criteria

- [ ] Reviewer receives the brief, architecture, system design and this ticket set directly.
- [ ] Record contradictions, missing failure paths, scope changes and acceptance gaps; resolve each finding.
- [ ] Align documents with session-only scope, App-local state and the approved questionnaire.
- [ ] If a ticket is too large for one focused change, split it and update dependencies before coding.

**Out of scope:** Design and ticket review; not retrospective certification of the existing code.  
**Data touched:** Documents only.  
**Risk:** A correct implementation of the wrong requirement still fails the task.

**Required closure evidence:** ticket review; relevant tests/checks; raw diff review and disposition (for code changes); commit or document reference. Until recorded, the ticket is not complete.

## P1-03 — Implement the approved versioned question configuration

**Baseline:** Existing draft questions; refinement needed.  
**Dependencies:** P1-02.  
**Outcome:** The form and diagnostic engine use the same approved pilot configuration.

### Acceptance criteria

- [ ] Move approved questions, choices and profile options into clearly named configuration modules.
- [ ] Centralise questionnaire and rule version constants; put versions in each generated result.
- [ ] Preserve question identities; document any semantic ID or version changes.
- [ ] Update the fictional example to the agreed set and verify every configured question has an answer slot.

**Out of scope:** No new UI design, scoring, AI or persistence.  
**Data touched:** Question definitions, rule references and fictional answers.  
**Risk:** Mismatched versions could make printed findings untraceable.

**Required closure evidence:** ticket review; relevant tests/checks; raw diff review and disposition (for code changes); commit or document reference. Until recorded, the ticket is not complete.

## P1-04 — Strengthen input validation

**Baseline:** Basic validation exists.  
**Dependencies:** P1-03.  
**Outcome:** The officer receives clear feedback for invalid or incomplete inputs.

### Acceptance criteria

- [ ] Reject unsupported response values and profile options, not only empty strings.
- [ ] Apply P1-01 field limits without silently truncating entered evidence.
- [ ] Keep Unknown valid, distinguish blank answers, and require a Not applicable explanation.
- [ ] Display actionable field errors and retain user input after a failure; test allowed and rejected cases.

**Out of scope:** No server validation, imports or storage.  
**Data touched:** In-memory profile and answers.  
**Risk:** Over-strict checks could prevent legitimate Unknown or Not applicable answers.

**Required closure evidence:** ticket review; relevant tests/checks; raw diff review and disposition (for code changes); commit or document reference. Until recorded, the ticket is not complete.

## P1-05 — Make generated findings and result snapshots traceable

**Baseline:** Core mapping exists.  
**Dependencies:** P1-03, P1-04.  
**Outcome:** Every result accurately reflects the inputs and rule version used to generate it.

### Acceptance criteria

- [ ] Use explicit finding categories and rule identifiers from approved configuration.
- [ ] Snapshot inputs and versions at generation; later edits do not mutate the snapshot.
- [ ] Cover all-Yes, all-Unknown, mixed, blank and Not applicable cases with meaningful tests.
- [ ] A No answer remains a potential gap; no score, bankability label or automatic government response is introduced.

**Out of scope:** No confirmed-barrier workflow, financial appraisal or policy recommendation engine.  
**Data touched:** Assessment snapshot and generated findings.  
**Risk:** Stale or over-interpreted results could misrepresent case evidence.

**Required closure evidence:** ticket review; relevant tests/checks; raw diff review and disposition (for code changes); commit or document reference. Until recorded, the ticket is not complete.

## P1-06 — Reconcile follow-ups when evidence changes

**Baseline:** Category-based reconciliation exists.  
**Dependencies:** P1-05.  
**Outcome:** The officer can see when a retained proposed action needs reconsideration.

### Acceptance criteria

- [ ] Remove follow-ups for resolved or reclassified findings.
- [ ] Retain edits for unchanged findings.
- [ ] When supporting notes or relevant profile context change, visibly mark retained follow-ups for review; define a user acknowledgement.
- [ ] Include review status in the printed result and test the unchanged, changed, resolved and reclassified cases.

**Out of scope:** No institutional assignments, referrals or notifications.  
**Data touched:** Follow-up edits and evidence comparison state.  
**Risk:** A retained action may no longer fit changed evidence.

**Required closure evidence:** ticket review; relevant tests/checks; raw diff review and disposition (for code changes); commit or document reference. Until recorded, the ticket is not complete.

## P1-07 — Handle generation errors and protect session state

**Baseline:** Normal journey exists; failure recovery pending.  
**Dependencies:** P1-04, P1-05.  
**Outcome:** A generation failure does not erase work or display a false success.

### Acceptance criteria

- [ ] Catch unexpected generation failures with a helpful retry/edit message.
- [ ] Do not replace a valid result with a partial failed result; clearly mark an old result stale when applicable.
- [ ] Verify clear and replacement require confirmation and cancellation preserves all work.
- [ ] Verify navigation preserves answers and refresh starts a new session; never log case content.

**Out of scope:** No autosave or session restoration.  
**Data touched:** In-memory draft, result and navigation state.  
**Risk:** A silent failure or lost work could undermine interviews.

**Required closure evidence:** ticket review; relevant tests/checks; raw diff review and disposition (for code changes); commit or document reference. Until recorded, the ticket is not complete.

## P1-08 — Verify and fix keyboard and narrow-screen use

**Baseline:** Styles exist; actual-browser checks pending.  
**Dependencies:** P1-07.  
**Outcome:** The approved flow is usable on a laptop, narrow screen and keyboard.

### Acceptance criteria

- [ ] Check a real desktop browser and a 390px viewport; no horizontal overflow or inaccessible controls.
- [ ] Complete the flow with the keyboard; verify labels, focus movement, error summary and radio navigation.
- [ ] Retain text labels alongside colours and fictional-example markers.
- [ ] Fix only demonstrated usability defects; record browser and viewport evidence.

**Out of scope:** No visual redesign or global-state refactor solely for folder structure.  
**Data touched:** UI controls and CSS; no new project fields.  
**Risk:** Simulated DOM tests do not prove browser layout or keyboard usability.

**Required closure evidence:** ticket review; relevant tests/checks; raw diff review and disposition (for code changes); commit or document reference. Until recorded, the ticket is not complete.

## P1-09 — Verify and fix the printable summary

**Baseline:** Print styles exist; actual output pending.  
**Dependencies:** P1-06, P1-08.  
**Outcome:** The officer can print a complete readable summary.

### Acceptance criteria

- [ ] Check an actual browser print preview with multi-page and long-note examples.
- [ ] Include all answers, evidence, applicability reasons, actions, review status, date, versions and validation disclaimer.
- [ ] Hide editing/navigation controls and avoid clipped or missing text.
- [ ] An incomplete or stale form must not appear to be a completed current diagnostic when printed through browser commands.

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

## P1-11 — Independently review the existing prototype and run acceptance testing

**Baseline:** Not started.  
**Dependencies:** P1-03 through P1-10.  
**Outcome:** The existing prototype receives the review it missed, and the officer verifies the job can be completed.

### Acceptance criteria

- [ ] A different model reviews the original prototype diff against main and its ticket, plus subsequent changes; fix or explicitly disposition findings.
- [ ] Run tests and production build at the candidate commit; record exact commit and results.
- [ ] The officer completes blank and fictional scenarios, edits evidence, distinguishes Unknown from gaps and prints a summary.
- [ ] Record task completion, confusion and defects; fix blockers and obtain explicit pilot acceptance. Record methodology assumptions separately from software acceptance.

**Out of scope:** No claim that software acceptance proves the diagnostic methodology or carbon projects are investment-ready.  
**Data touched:** Review evidence and acceptance notes; use fictional/anonymised data.  
**Risk:** Mockup approval is not task-based acceptance.

**Required closure evidence:** ticket review; relevant tests/checks; raw diff review and disposition (for code changes); commit or document reference. Until recorded, the ticket is not complete.

## P1-12 — Release and verify the Phase 1 pilot

**Baseline:** Preview already exists; pilot release pending.  
**Dependencies:** P1-11 accepted.  
**Outcome:** The accepted Phase 1 build is available at the intended Vercel URL.

### Acceptance criteria

- [ ] Confirm target project, audience, release environment and exact reviewed commit.
- [ ] Resolve independent reviews before merge; retain a known working deployment for recovery.
- [ ] Deploy the accepted commit, wait for READY and run the core flow smoke test on the release URL.
- [ ] Record URL, commit, checks and known session-only limitations; mark Phase 1 complete only when acceptance and verification evidence are recorded.

**Out of scope:** No Phase 2 save/reopen, database, accounts or paid additions.  
**Data touched:** Reviewed source and Vercel deployment metadata.  
**Risk:** A successful build alone does not show that the deployed flow works.

**Required closure evidence:** ticket review; relevant tests/checks; raw diff review and disposition (for code changes); commit or document reference. Until recorded, the ticket is not complete.

## First action

P1-01 specification and its wording/limits are officer-approved. Complete P1-02 independent review and design alignment next, then implement the configuration under P1-03. Approval is recorded; independent review has not yet taken place.

## Phase 2 handoff

After P1-12, separately design and review the structured assessment file format, export, import validation, supported versions, replacement confirmation and regeneration behaviour. No save/reopen code is included in Phase 1 tickets.

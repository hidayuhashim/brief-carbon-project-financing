# P1-02 — Independent design and ticket review

Date: 4 December 2026.  
Baseline: `caaf470a48ef623c299d82e6c7e9b8e038048786` on main.  
Status: Complete. Independent reviewer approved P1-02 closure and P1-01 specification review after checking the raw alignment diff and dispositions on 4 December 2026.  
Reviewer: separate `gpt-6.2-astra` reviewer, task `ticket_02_independent_review`; the reviewer did not author these changes.  
Owner: implementation agent, responsible for document alignment and dispositions.

## Inputs and scope

The independent reviewer read the original `Md file AI.docx` directly (ZIP/XML extraction), `architecture.md`, `system-design.md`, `questionnaire-spec.md`, `docs/phase-1-tickets.md`, `README.md` and the prototype as needed for baseline context. The original brief is unchanged. The four diagnostic dimensions, officer-approved 14-question wording/profile options/limits, TypeScript/GitHub/Vercel stack and session-only scope remain intact.

This is independent requirements/design review, including P1-01 specification completeness and P1-02's own acceptance criteria. It is not retrospective software review, real-browser verification, officer software acceptance or stakeholder validation. The current app still uses 11 questions; P1-03 implements the reviewed configuration.

## Findings and dispositions

| ID | Priority | Finding and source | Resolution / implementation owner |
| --- | --- | --- | --- |
| R01 | Medium | Architecture §§7,15, system design §§5,14,16 and README describe approved questions as unresolved or point to an unmerged branch. | Align status and precedence: original brief gives scope, questionnaire-spec.md controls approved wording/options/limits, design defines behaviour. main is the integration baseline after PR #2. P1-03 implements the 14 questions; stakeholder validation stays pending. |
| R02 | High | Architecture §6's per-question ruleId differs from the response-specific rule contract; P1-03/P1-05 do not fully own exact wording, helpers, prefixes and parity checks. | Separate rule family, response-specific rule ID and stable finding identity. P1-03 owns configuration/rendered guidance and matrix checks. P1-05 owns immutable result versions, exact finding templates, response-dependent actions and traceability. |
| R03 | High | System design §§7–10 omit the data, snapshot comparison, sticky state and acknowledgement required by P1-06. | Define needsReview, same-question note/reason comparison and all-profile/fictional-context comparison against the previous successful snapshot. Repeated regeneration preserves flags; explicit per-action acknowledgement clears them; subsequent context changes set them again. P1-06 implements; P1-09 verifies printed flags. |
| R04 | High | Approved 2,000/200 action/party limits have no clear implementation owner or invalid-print handling. | P1-04 validates assessment fields; P1-06 validates follow-up fields, retains invalid text and blocks acknowledgement/app printing. P1-09 prints a correction notice for invalid follow-ups, including browser shortcuts. Review flags remain printable when inputs are valid. |
| R05 | High | Generation/print contracts omit initial versus regeneration failure, atomic publication and stale browser-print behaviour. | P1-07 preserves drafts, last successful result and action edits with recoverable retry/edit feedback. Unchanged prior inputs allow the last good result; changed inputs mark it stale. P1-09 prints only a no-current-summary notice for unfinished/stale/no-result states. |
| R06 | Medium | P1-01 closure depends on the review performed by its dependent P1-02, and P1-11 bundles independent review/remediation and human acceptance. Comparing with main after merge may yield an empty diff. | Define the officer-approved specification artifact as P1-02's prerequisite. Split P1-11 into P1-11A software review and P1-11B officer acceptance; retain all other numbers and update P1-12 dependency. Pin the historical code review range and require separate candidate-diff review. Large remediation is split only when concrete findings warrant it. |
| R07 | Medium | P1-12 lacks failed-deployment/smoke recovery, and release statements risk conflating merged/READY with accepted. | P1-12 records exact commit/URL, stops on failure and verifies recovery to a known working deployment when needed. Preserve audience; unresolved content capture prevents real-evidence release. Independent review and officer acceptance remain explicit gates despite the earlier user-directed merge. |
| R08 | Medium | Session warning, inline validation, complete answer record and fictional-print marker are not fully owned by ticket checks; optional component layout can look compulsory. | P1-08 verifies session warning and inline errors; P1-05 owns complete snapshot record; P1-09 checks fictional markers and full long-text output. Keep App-local state and make the folder tree illustrative rather than a refactor requirement. |

All resolutions are bounded document changes within approved scope. No new screen, backend, accounts, persistence, scoring, AI, programme matching or financial model is introduced. No approved question wording or numeric limit is changed.

## Ticket sizing decision

There are now 13 work items: P1-01 through P1-10, P1-11A, P1-11B and P1-12. P1-11 was split because independent software review/remediation and officer acceptance have different actors, evidence and waiting points. Other tickets remain focused outcomes using the existing prototype. Split additional remediation only when actual review findings demonstrate the need; this review does not create speculative features.

## Verification and closure

- The separate reviewer inspected the raw alignment diff and confirmed: “Independent review outcome: approved for P1-02 closure.” R01–R08 are resolved; the reviewer explicitly confirmed P1-03 can proceed.
- Follow-up review also corrected P1-08's dependency on P1-06, removed repeat approval of unchanged wording, distinguished disabled app printing from native print notices, and clarified that only Not applicable requires a reason.
- Structural checks passed: 13 unique work items matching the overview, ordered valid dependencies, the P1-08 dual prerequisite, 14 approved questions, unchanged application/dependencies/source brief and valid local review references. Approved matrix wording, response mapping, options and limits are unchanged; questionnaire edits record review status only.
- `git -c core.whitespace=-blank-at-eol diff --check` passed (Markdown uses intentional two-space hard breaks). Application tests/build were not rerun for this documentation-only change; prior test evidence is historical, not a new software sign-off.
- P1-01's outstanding specification review and all P1-02 acceptance items are complete. Retrospective software review, real-browser checks, officer software acceptance and stakeholder validation remain pending.

## Handoff

P1-03 may now implement the approved configuration. User task-based acceptance is reserved for P1-11B and is not needed again for unchanged questionnaire wording or P1-02 design resolutions.

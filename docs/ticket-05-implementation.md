# P1-05 — Traceable findings and result snapshots

Date: 4 December 2026.  
Baseline: `b6cd26117fc92526b38e5f161e5ffd073d0110d8` on main.  
Status: Complete; independent ticket and raw-diff review approved on 4 December 2026. Ready for merge; preview verification is separate.

## Ticket review

A separate gpt-6.2-astra reviewer reviewed P1-05, the approved specification and relevant design/source before implementation. No blocking requirement issue was identified. The reviewer requested stable machine categories independent of labels/rules, mixed-case traceability, deeply isolated input snapshots, complete Yes/Not applicable records and rejection of late-invalid inputs before publishing a result.

## Implementation

- `createDiagnosticResult` clones and validates the entire assessment, prepares all 14 answer records and findings, captures section names, ISO generation time and both configured versions, and returns a deeply frozen, readonly result.
- Every complete answer record captures question wording, answer, evidence/reason, rule ID and lowercase response code. Findings additionally capture category code, display label, exact approved explanation, response-specific suggested action and “To be discussed” default party.
- Stable finding identity is `{questionId}:{category}`, using incomplete-element/potential-gap/missing-information. Rule references remain `pilot-draft-2/{questionId}/{responseCode}`. Historical response-label finding identities are not migrated: Phase 1 has no persistent assessment/import. Question meanings and rule semantics did not change, so the approved versions remain pilot-draft-2.
- The results renderer uses captured profile/fictional status, records, labels, rule references, date and versions. Yes entries display their self-reported status; Not applicable entries retain their explanation. No remains a potential gap requiring validation, and Unknown remains missing information.
- Editable follow-up actions remain separate from the frozen generated defaults. Reconciliation uses captured defaults. The app prepares the complete result and reconciled follow-ups before updating successful-result state; a failed preparation produces no partial successful result. Catch/retry feedback remains P1-07.

## Verification

`npm ci` succeeded. `npm test` passed 47 tests (6 diagnostic safeguards, 4 configuration/specification parity checks, 16 validation boundary tests, 8 new result-snapshot tests and 13 UI interaction tests). `npm run build` passed strict TypeScript checking and the Vite production build.

New checks cover exact mixed-case traceability/identities, captured action defaults, all-Yes/all-Unknown/all-Not-applicable records, empty notes, Not applicable reasons, nested draft/configuration mutation isolation, runtime freezing, blank and late-invalid responses, an injected late rule failure, regeneration without rewriting old output and separate follow-up edits. UI tests verify complete 14-answer records for each edge case and deliberately different stored metadata/wording to detect rendering from live constants.

No real-browser layout, keyboard or native print verification is claimed; those remain P1-08/P1-09. The current app still operates in memory. No database or Neon credentials, external calls, new dependencies, storage, AI, scores or bankability claims are introduced.

## Independent raw-diff review

The separate gpt-6.2-astra reviewer inspected the complete raw diff against the baseline and new snapshot test file, approved closure without findings, and independently ran all 47 tests, strict TypeScript checking and the Vite production build successfully. No review findings remain open. All four P1-05 acceptance items are checked in the ticket plan.

Approved question wording, response mapping, profile options, input limits and package dependencies are unchanged. Markdown-aware diff whitespace checks passed. Closure updates affect documentation only. Later P1-06 action-review/limit handling, P1-07 recoverable errors, P1-11A software review and P1-11B officer acceptance remain open.

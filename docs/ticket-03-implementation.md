# P1-03 — Approved question configuration

Date: 4 December 2026.  
Baseline: `0169922d4a72a04fd3d7d0c9f7dfd2a9b5076e5d` on main.  
Status: Implementation complete; independent ticket and raw-diff review approved on 4 December 2026. Ready for merge. Preview/deployment status is verified separately.

## Ticket review

A separate gpt-6.2-astra reviewer read P1-03, the approved specification and P1-02 review evidence before implementation and approved the ticket. The reviewer requested direct matrix parity checks, response/profile/guidance checks, fresh answer slots, independently authored split-case notes and a rendered section journey. No blocking scope issue was identified.

## Implementation

- `src/config/questionnaire.ts` contains 14 exact question prompts, evidence prompts, interpretations and actions, five response labels/codes/meanings, assessor guidance, dimension order and questionnaire version.
- `src/config/profile.ts` contains approved project-type and development-stage options.
- `src/config/rules.ts` contains the rule version, exact explanation templates, response-specific action prefixes, rule reference helper and default proposed party.
- The existing form and engine use the same configuration. The existing assessment views render interpretations, evidence prompts and expandable assessor guidance; no new screen was added.
- `src/data/fictionalExample.ts` contains fresh answers for every current ID, including separate rights/approval, methodology/pathway and amount/timing evidence notes. No legacy answers are copied or migrated. The historical ID map remains in questionnaire-spec.md section 5.
- Domain safeguards remain; finding responses are narrowed to Partly/No/Unknown at creation. UI rule labels and version labels use the central constants.

## Verification

`npm ci` succeeded. `npm test` passed all 16 tests (6 existing diagnostic safeguards updated to the new IDs, 4 configuration/specification parity checks and 6 UI interaction tests). `npm run build` passed strict TypeScript checking and the Vite production build.

The parity tests compare every configured matrix field to questionnaire-spec.md, check ordered identities and 5/3/2/4 counts, response meanings/codes, guidance, profile options, all per-question/response explanation and action contracts, blank/demo coverage and refusal to silently migrate a legacy compound response. The simulated-DOM journey traverses each dimension and displays all 14 answers in review/results.

No visual, narrow-screen, keyboard or native-print browser verification is claimed here; those remain P1-08/P1-09. No stakeholder validation, financing adequacy or bankability claim is made.

## Scope handoff

P1-04 retains runtime option and length-limit hardening. P1-05 retains immutable result-version capture, kind-based finding identity and complete result traceability. P1-06 retains sticky follow-up review flags and action/party validation. P1-07 retains atomic generation-failure recovery. These tickets are not closed by this change. Existing App-local state and session-only behaviour remain; no dependency, accounts, backend, storage, AI, scoring or design overhaul was added.

## Independent code review

The separate gpt-6.2-astra reviewer inspected the complete raw diff against the baseline, all new files and the ticket, and approved P1-03 closure with no blocking code findings. The reviewer independently reran all 16 tests and the production build successfully.

Review dispositions:
- Narrow Finding.answer.value to Partly/No/Unknown when constructing findings, removing unsafe casts and empty-action fallbacks: resolved.
- Correct stale documentation about 11 live questions, draft-1 labels and pending implementation, while retaining explicit historical evidence: resolved.
- Correct README’s obsolete statement that question/rule configuration resides in domain.ts: resolved; domain.ts consumes the configuration modules.

All four P1-03 acceptance criteria are checked in the ticket plan. Application tests and strict TypeScript/build passed on the reviewed code; subsequent closure edits affect documentation only.

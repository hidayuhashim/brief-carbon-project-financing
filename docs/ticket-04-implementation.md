# P1-04 — Input validation

Date: 4 December 2026.  
Baseline: `ea07d48ceba9e0a6ffe2d3fe962a214ffcbe6f97` on main.  
Status: Complete; independent ticket and raw-diff review approved on 4 December 2026. Ready for merge; preview verification is separate.

## Ticket review

A separate gpt-6.2-astra reviewer reviewed P1-04, approved limits and existing validation before implementation and found no blocking requirement issue. The reviewer requested exact option membership, raw JavaScript length boundaries including Unicode/outer whitespace, whitespace-only required text, independent field errors, conditional-field retention, section isolation, full-generation rejection and UI correction tests.

## Changes

- Validate project type, development stage and every response against the approved configuration. Blank response errors explicitly offer Unknown; unsupported options produce a separate correction message.
- Centralise the approved reference (100), Other type (200), location (200), obstacle (2,000), evidence note (4,000) and Not applicable reason (1,000) limits in src/config/validation.ts. Action/party limits remain P1-06 work.
- Required text is checked with trim; maximum lengths use the original string.length without rewriting entries. There is no HTML maxLength clipping or truncation.
- Return separate response, note and reason error keys. Optional evidence may be empty; Unknown is valid. Not applicable requires a non-whitespace reason. Hidden conditional Other/reason values are preserved and checked when active, avoiding errors on invisible fields.
- The existing form shows character counts, specific inline errors, descriptive error-summary labels and associated aria-invalid/aria-describedby values. Validation failure leaves the draft intact; correction permits continuing. Full-assessment validation still runs before generation.

## Checks

Final checks: npm ci succeeded; all 35 tests passed; npm run build passed strict TypeScript and the Vite production build. The tests cover exact/+1 limits for all six bounded fields (notes/reasons across every question), raw length/Unicode/outer whitespace, supported/unsupported options, blank/Unknown distinction, required whitespace, simultaneous errors, section/full checks, hidden conditional preservation, UI error associations, over-limit retention and correction/navigation.

No new dependency or persistence is introduced. Accounts, AI, scoring, result-version snapshot changes, action/party validation/review flags and unexpected-generation recovery remain outside this ticket. Simulated-DOM tests do not establish browser layout or native print correctness; P1-08/P1-09 remain open.

## Independent raw-diff review

The separate gpt-6.2-astra reviewer examined the complete raw diff and new files, found one edge-case issue and then approved closure after checking its resolution. The reviewer independently reran all 35 tests and strict TypeScript/Vite build successfully. No blocking findings remain.

Finding: an over-limit required entry containing only whitespace showed a required-field message without the approved limit. Resolution: check raw length before the whitespace-required test; add a regression for over-limit all-whitespace reference, Other type, location and applicability reason. Verified that the limit is displayed and the full entry is retained.

The source question configuration, approved wording/options, package manifest and lockfile are unchanged. Markdown-aware diff whitespace checks passed. All four P1-04 acceptance criteria are checked in the ticket plan. The subsequent closure edits affect documentation only.

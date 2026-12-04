# P1-06 — Follow-up review after evidence changes

Date: 4 December 2026.  
Baseline: `248bf1a4c80676ce4c2fa38f7dfc44ef65ec594d` on main.  
Status: Complete; independent ticket and raw-diff review approved on 4 December 2026. Ready for merge; preview verification is separate.

## Ticket review

A separate gpt-6.2-astra reviewer reviewed P1-06, system design section 10 and the approved limits before implementation. No blocking scope issue was found. The reviewer requested checks distinguishing own-question/global/unrelated changes, sticky flags and per-action acknowledgement, removal/reclassification, raw UTF-16 boundaries and aggregate invalid-proposal handling.

## Implementation

- reconcile now receives previous and next successful assessment snapshots explicitly. It retains action/party edits for stable finding identities, removes obsolete entries and creates unflagged defaults for new identities.
- For a retained action, changes to its own question's evidence note or applicability reason set needsReview. Any change to any profile field (including retained Other text) or the fictional marker flags every retained action. Missing previous comparison context conservatively flags retained actions.
- Review flags survive repeated regeneration and edits to action/party text. Only the explicit “Reviewed against current evidence” action clears the chosen flag; subsequent evidence changes set it again.
- validateFollowUps applies raw JavaScript length limits of 2,000 for action and 200 for proposed party. Entries may intentionally be empty; no unapproved minimum requirement is introduced. Over-limit text is preserved in full, with counts, associated inline errors and a correction summary.
- Any invalid current action/party prevents all acknowledgement and app printing until corrected. Valid unresolved review flags may print. Each finding's review status is outside editing-only containers, so it is included with the printable result.
- The main element exposes data-follow-up-validity. Invalid proposals produce a print-only correction notice and a print rule hides assessment content. Actual native-print/pagination and unfinished/stale-print checks remain P1-09.

## Verification

npm ci succeeded. All 68 tests passed: 6 diagnostic safeguards, 4 configuration/specification parity checks, 16 assessment-validation tests, 8 result-snapshot tests, 18 follow-up tests and 16 UI interaction tests. npm run build passed strict TypeScript checking and the Vite production build.

New regressions cover unchanged edits, own-note/reason changes, unrelated evidence, every profile field and fictional status, missing prior context, sticky flags, explicit per-action acknowledgement and reflagging, fresh defaults after resolution/reclassification, exact/+1 Unicode and whitespace limits, aggregate invalid acknowledgement blocking and optional empty proposals. Simulated-DOM flows verify retained text, disabled acknowledgement/print controls, error associations, valid flagged printing, printable status markup and the native-print invalid-state hook/notice.

No real-browser native-print or layout verification is claimed. Those remain P1-08/P1-09. No dependency, question wording, rule version, scoring, database/storage or external service changes are introduced. P1-07 catch/retry recovery and later pilot review/acceptance remain open.

## Independent raw-diff review

The separate gpt-6.2-astra reviewer inspected the complete raw diff and all new files against the baseline, approved P1-06 closure with no findings, and independently reran all 68 tests and the strict TypeScript/Vite production build successfully. The invalid-proposal print notice/CSS and printable review status were checked by code inspection; no browser print/PDF verification is claimed. All five P1-06 acceptance criteria are checked in the plan.

The approved question configuration, templates, rule versions and package dependencies are unchanged. Only the approved action/party limits were added to validation configuration. Markdown-aware diff whitespace checks passed. Subsequent closure edits affect documentation only. P1-07 and later verification/pilot acceptance remain open.

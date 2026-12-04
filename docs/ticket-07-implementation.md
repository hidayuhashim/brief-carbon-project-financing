# P1-07 — Generation recovery and session protection

Date: 4 December 2026.  
Baseline: `ef712ff39c15d59afce3581801b3604d242bb575` on main.  
Status: Complete; independent ticket and raw-diff review approved. Ready for merge; preview verification is separate.

## Ticket review

A separate gpt-6.2-astra reviewer reviewed P1-07 and the existing failure/state design before implementation. No blockers were identified. The reviewer highlighted edit-then-revert equality, validation/result/reconciliation fault injection, preserved previous results and follow-ups, and the missing Resume path after Back to the start screen or cancelled replacement.

## Implementation

- Generation validates and prepares the entire next result/follow-up map inside a guarded operation. Exceptions produce static retry/edit feedback; no exception message, stack, case content or diagnostic payload is rendered or logged.
- A failed attempt leaves the draft, previous successful result/timestamp and all edited follow-ups intact. The user can retry, edit the assessment or view the retained prior summary.
- assessmentMatchesSnapshot compares actual profile, response, evidence, applicability and fictional-marker content. A retained result is stale when these differ; reverting edits to their captured values restores current status. Failed generation alone does not invalidate a matching summary.
- A stale previous summary displays a clear banner and blocks app printing. An unchanged prior summary may still print. data-diagnostic-status exposes incomplete/current/stale state for later native-print safeguards; P1-09 retains actual browser print/PDF verification and remaining unfinished/stale native-print handling.
- Active sessions offer Resume assessment on the start screen. Replacement confirmation includes existing session/result/follow-up state, including when returning through Back. Cancellation preserves all state. Confirmed clear or replacement resets the appropriate session state.
- All state remains local to the mounted application. No localStorage/sessionStorage, autosave, API or restoration is added.

## Verification

npm ci succeeded. All 79 tests across eight files passed; npm run build passed strict TypeScript checking and the Vite production build.

The 11 added tests cover initial validation, late-evaluation and reconciliation failures; no partial result or leaked exception payload; successful retry; retained current/stale previous results, dates and edited/over-limit proposals; failed regeneration after edit/revert; explicit editing; cancellation of clear/replacement; resume from Start; fresh remount with no browser-storage use; and snapshot comparison for all recorded fields.

Session refresh is modelled through unmount/remount and storage-access assertions. No actual browser reload, visual/mobile/keyboard or native print/PDF verification is claimed; those remain P1-08/P1-09. Existing diagnostic, snapshot, follow-up and validation tests remain passing.

## Independent review

The separate gpt-6.2-astra reviewer inspected the full raw source diff and both new test files, independently ran all 79 tests and strict TypeScript/Vite build, and approved the code with no blocking findings. Recovery preserves draft/prior-result/follow-up state; edit reversion restores validity. All four P1-07 acceptance criteria are checked in the plan. Closure edits affect documentation only.

The approved question configuration, rules, field limits and package dependencies are unchanged. No persistence or external service configuration was modified. P1-08 through P1-12 and stakeholder validation remain open.

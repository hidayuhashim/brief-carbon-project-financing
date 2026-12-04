# Ticket: complete clickable assessment mockup

Status: Historical prototype ticket. Merged to main at user request via PR #2; independent software review and real-browser checks remain pending under P1-11A and P1-08/P1-09. P1-02 reviews the design/ticket plan only.

## Outcome
A policy officer can explore a fictional case or enter an anonymised case, move through four diagnostic dimensions, review inputs, and print a transparent summary.

## Acceptance criteria
- Start offers blank assessment and a clearly labelled fictional example.
- Profile requires reference, type, location and stage; Other requires a description.
- Each question has five options, an optional evidence note, and a required Not applicable explanation.
- Blank answers prevent continuation; Unknown remains a valid explicit answer.
- Back and forward navigation preserve inputs.
- Review offers edits before generation.
- Results separate potential gaps, incomplete elements and missing information.
- Each finding displays its answer, evidence and rule identifier.
- Proposed actions and parties can be edited and appear in print.
- No-gap and all-Unknown cases explain the limits of the output.
- Inputs changed after generation require regeneration before results can be printed.
- Clearing or replacing work requires confirmation.
- Mobile, keyboard and print journeys remain readable.
- Type checking, build and diagnostic tests pass.
- A different model reviews the raw diff and ticket; findings are resolved.
- Generate and commit a dependency lockfile before merge.

## Out of scope
Accounts, databases, uploads, AI, live prices, financial scores, matching, transactions and production deployment.

## Data touched
Browser memory only. Public source contains fictional demonstration data only.

## Risks
Draft questions may mislead unless clearly labelled. Refresh clears work. Self-reported answers cannot establish confirmed barriers, causes, eligibility or policy failures.

## Outstanding manual checks before pilot acceptance
1. Open a blank assessment; trigger profile validation, then complete it.
2. Trigger blank-answer and Not applicable explanation errors.
3. Navigate backwards and forwards; verify notes remain.
4. Load the fictional example, confirming replacement, and generate results.
5. Change a finding to Yes and regenerate; verify it and its old action disappear.
6. Test all Yes, all Unknown and Not applicable cases.
7. Edit actions and responsible parties; verify print preview includes full text.
8. Test a narrow viewport, keyboard focus and clear/cancel behaviour.

## Current evidence
TypeScript checking and production build pass. All 11 tests pass, including the complete fictional flow, input validation, Not applicable explanations, answer regeneration, preserved follow-up edits, print invocation and cancelled clearing. A dependency lockfile is included. Visual/mobile/print browser checks and independent model review remain pending; the browser binary was unavailable and its download was blocked. Vercel was subsequently connected and a prototype preview verified READY; exact release verification remains P1-12. The checklist above remains evidence to collect despite the user-directed merge.

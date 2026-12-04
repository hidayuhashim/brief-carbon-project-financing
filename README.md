# Carbon Financing Diagnostic — clickable mockup

Draft frontend prototype for **Enabling Carbon Project Financing to Support Malaysia’s Carbon Market Development**.

## Run
Use Node.js 22 LTS or newer supported LTS.

```sh
npm ci
npm run dev
```

```sh
npm test
npm run build
npm run preview
```

Dependencies are locked in package-lock.json. Use npm ci for reproducible installation.

## Flow
Start → Profile → Readiness → Revenue → Risk → Financing → Review → Results → Edit or print.

The navy/teal interface follows the conceptual mockup. This is an interactive interpretation, not a pixel-exact reproduction. The generated illustration itself is not bundled.

All questions, interpretations and suggested actions are **draft and unvalidated**. DEMO-001 is fictional. Results distinguish incomplete elements, potential gaps requiring validation, and missing information. No score or bankability certification is produced.

Assessment content and proposed actions stay in memory. Refreshing or closing clears entries. There are no accounts, external APIs, database, analytics or AI calls.

## Vercel preview
The repository is connected to Vercel and a prototype preview was previously verified READY. The prototype and Ticket 1 specification were merged into `main` through PR #2 at the user’s request. Use the Vite preset, build command `npm run build`, output `dist`; no environment variables are required. A push/merge may trigger deployment but does not prove pilot acceptance. Verify the exact deployment and preserve access settings under P1-12.

## Review status
P1-03 implements the 14 approved pilot questions in questionnaire-spec.md, with shared configuration, assessor guidance, row-specific interpretations, evidence prompts and a revised fictional example. Questionnaire and rule constants are pilot-draft-2. P1-05 captures immutable inputs, question/answer records, findings, generation time and both versions; results render those stored values. P1-02’s independent document review and dispositions are recorded in docs/ticket-02-review.md. That review does not review or certify the software. TypeScript checking, the production build and 79 automated tests across eight files pass for the P1-07 change, including injected generation failures, retry/edit recovery, retained previous summaries/actions, cancellation/resume, snapshot equality and simulated session reset. P1-08 verifies actual Chromium keyboard and layout behaviour at 1280 × 900 and 390 × 900, including maximum-length profile details and retained-action acknowledgement. P1-09 implements print eligibility and verifies actual Chromium PDF output, including maximum-length evidence and proposal text. Its native print-preview observation remains open; see docs/ticket-09-implementation.md. P1-08 browser evidence is in docs/ticket-08-implementation.md. Do not label the pilot ready until P1-03 through P1-12 acceptance criteria are satisfied. P1-11A reviews the historical prototype; P1-11B records officer acceptance.

See `architecture.md` for the intended MVP architecture. The prototype keeps state in the App component rather than introducing context/reducer machinery yet. The engine in `src/domain.ts` consumes the shared approved configuration.

Configuration lives in `src/config/questionnaire.ts`, `src/config/profile.ts` and `src/config/rules.ts`; fictional answers are in `src/data/fictionalExample.ts`. Legacy-to-current identities are documented in questionnaire-spec.md section 5. No legacy compound answers are migrated.

P1-03 independent ticket and raw-diff review is complete; see docs/ticket-03-implementation.md. Deployment/preview verification is recorded separately from local checks and does not establish pilot acceptance.

P1-04 independent ticket/raw-diff review is complete. It applies the approved profile/evidence/applicability limits and exact option checks, with non-truncating inputs and associated field errors. See docs/ticket-04-implementation.md. P1-06 applies the approved action/party limits.

P1-05 captures rule references and suggested-action defaults with each result, using stable finding identities independent of displayed labels. The implementation and approved independent review are recorded in docs/ticket-05-implementation.md. P1-06 adds retained-action review flags, acknowledgement and action/party limits; P1-07 adds recoverable generation errors and protected session navigation.

P1-06 compares retained actions with the previous successful input snapshot. Changed evidence or project context sets a review flag that survives regeneration and text edits until explicitly acknowledged. Flags remain visible in printable content. Invalid proposals retain their text and prevent acknowledgement/app printing; native print receives a correction notice. Actual browser/native-print verification remains P1-08/P1-09. See docs/ticket-06-implementation.md.

P1-07 provides static, non-sensitive failure feedback with Retry generation, Edit assessment and View previous summary controls. The old result retains its recorded date/content and is marked stale only when actual inputs differ. Back to the start screen offers Resume assessment; confirmed clearing/replacement resets the session, while cancellation preserves it. The app does not log exception details or persist assessment data. See docs/ticket-07-implementation.md.

P1-08 fixes unbroken profile text overflow, keyboard focus after evidence-review acknowledgement and unreadably small mobile progress labels. Run `npm run test:browser` after installing Playwright Chromium; the browser suite is separate from the 79 unit/component tests.

P1-09 prevents native printing of partial or stale assessments and improves long-answer pagination. `npm run test:print` checks actual Chromium PDFs with Poppler, separately from the native print-preview observation still needed to close the ticket. All 85 unit/component tests, the production build and the keyboard/browser harness pass.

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
The current app remains the 11-question prototype. The approved 14-question pilot specification is in questionnaire-spec.md; P1-03 implements it. P1-02’s independent document review and dispositions are recorded in docs/ticket-02-review.md. That review does not review or certify the software. TypeScript checking, the production build and 11 automated tests (6 diagnostic tests and 5 UI interaction tests) pass. Browser visual/mobile/print checks remain pending: the installed browser binary was absent and the browser download was blocked. The user-directed merge into main did not complete these checks. Do not label the pilot ready until P1-03 through P1-12 acceptance criteria are satisfied. P1-11A reviews the historical prototype; P1-11B records officer acceptance.

See `architecture.md` for the intended MVP architecture. The prototype keeps state in the App component rather than introducing context/reducer machinery yet. Questions and deterministic rules are isolated in `src/domain.ts`.

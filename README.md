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
Import this repository into your Vercel account and select the `feat/clickable-mockup` branch for a preview. Use the Vite preset, build command `npm run build`, output `dist`. No environment variables are required. A GitHub push alone does not confirm deployment.

## Review status
This branch is a draft for independent review. The builder has not obtained an independent model review. TypeScript checking, the production build and 11 automated tests (6 diagnostic tests and 5 UI interaction tests) pass. Browser visual/mobile/print checks remain pending: the installed browser binary was absent and the browser download was blocked. Do not merge or label production-ready until the checklist in `docs/mockup-ticket.md` is complete.

See `architecture.md` for the intended MVP architecture. The prototype keeps state in the App component rather than introducing context/reducer machinery yet. Questions and deterministic rules are isolated in `src/domain.ts`.

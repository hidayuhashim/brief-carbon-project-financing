# P1-08 — Keyboard and narrow-screen use

Baseline: `a329501ce883e43acd7c11b394ac580a3472d2fe` (merged P1-07).
Branch: `feat/ticket-08-accessibility`. The PR commit identifies the reviewed candidate.

## Demonstrated defects and fixes

Real Chromium 158.0.8127.0, headless Linux, 1280 × 900 and 390 × 900 CSS-pixel viewports:

| Observation before the change | Targeted fix | Verification after the change |
| --- | --- | --- |
| Valid unbroken case reference (100 characters) and location (200 characters) stretched Review and Results: document widths 1858px at 1280px and 1712px at 390px. | Wrap card paragraphs/headings; let the title flex child shrink. | Document width equals viewport throughout the journey, including Review/Results with these maximum-length values. |
| Acknowledging changed evidence removed the focused button and left focus on `BODY`. | Focus the persistent review-status paragraph when acknowledging; give that target a visible focus outline. | Focus remains on the finding's status, then the next Tab reaches its proposed-action field. |
| Mobile progress labels computed to 9px. | Use 14px progress labels in two rows of three on narrow screens; suppress the connector at the row boundary. | Real browser computed size is 14px; no overflow or off-screen controls. |

## Browser evidence

`scripts/check-browser.mjs` uses Playwright to drive actual Chromium, rather than a simulated DOM. It passes at **both 1280 × 900 and 390 × 900**. The blank assessment journey uses keyboard events only after navigation: Tab, Shift+Tab, Enter, Space and radio/select arrow keys. No `click`, `fill`, `focus`, injected assessment state or local-storage setup is used for that journey.

- Start → Profile → four dimensions → Review → Results → edit evidence → regenerate → acknowledge retained proposal.
- All 14 questions are answered. The journey includes Partly, No, Unknown, Yes and Not applicable with an explanation.
- Empty profile/question submissions and a missing applicability explanation focus the error summary and expose associated inline errors. The journey uses labelled profile and proposal controls and exercises the evidence and applicability fields by keyboard.
- Screen headings receive focus on navigation; radio-arrow selection and Shift+Tab work. The changed-evidence acknowledgement retains the proposal and leaves focus in the finding.
- Session-only warnings appear before starting and alongside the form. Finding categories retain text labels alongside colours.
- At every main screen, document scroll width equals client width and interactive controls remain within viewport bounds, including maximum valid unbroken profile values.
- A **separate pointer-driven fixture check** confirms the fictional marker on the example profile and generated output. It is not described as keyboard testing.
- No uncaught page errors occur during the keyboard journey.

Run after `npm ci`:

```sh
npx playwright install chromium
npm run test:browser
```

This environment's normal browser CDN returned HTTP 403. The successful run instead used an external temporary `@sparticuz/chromium@158.0.0` runtime obtained through npm, with Playwright 1.62.1:

```sh
BROWSER_RUNTIME_MODULE=/absolute/path/to/@sparticuz/chromium/build/index.js npm run test:browser
```

`BROWSER_EXECUTABLE_PATH` alternatively accepts an installed Chromium binary. `BROWSER_SCREENSHOT_DIR` optionally writes viewport screenshots to an existing directory. The external browser package and screenshots are not application dependencies or bundled assets. This is headless desktop Chromium at a narrow viewport, not a physical-phone/Safari or screen-reader certification.

## Checks and independent review

- `npm test`: 79 tests pass across eight files.
- `npm run build`: TypeScript and production Vite build pass.
- `npm run test:browser`: both viewport journeys pass as described above.
- Independent different-model ticket pre-review: passed, no blockers. Raw-diff review: approved with no blocking findings. The independent reviewer reran all 79 tests, the production build and both actual-browser journeys, confirming width/control bounds and acknowledgement focus.

Print/PDF verification remains P1-09. Privacy/release verification, officer acceptance and stakeholder validation remain separate. Assessment entries remain session-only.

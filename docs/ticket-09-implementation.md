# P1-09 — Printable summary

Baseline: `9fa9c8129684806766150e83bc12ac1121918f2d` (merged P1-08).
Branch: `feat/ticket-09-print`. The PR commit identifies the reviewed candidate.

**Status: implementation and automated PDF checks reviewed; native browser print-preview observation remains open. P1-09 is not closed.**

## Changes

An actual Chromium PDF from the baseline's incomplete profile included the draft case reference, field contents, labels and footer. Printing from Start also printed the welcome screen. The existing correction-only guard covered invalid proposals but did not cover incomplete or stale assessments.

One eligibility calculation now controls both the app's print action and printable content:

| State | Printable output |
| --- | --- |
| Start, incomplete form, ungenerated Review or initial generation failure | Only `No current diagnostic summary` |
| Editing a previous assessment, including unchanged inputs | Only `No current diagnostic summary` |
| Viewing a stale previous result after failed regeneration | Only `No current diagnostic summary` |
| Current Results with an invalid action or responsible party | Only a correction notice; no case content |
| Current Results, including a retained current result viewed after unchanged-input generation failure | Full diagnostic summary |

Non-current views take precedence over proposal validity. Notice-only output hides the app header, case content, error panels and footer. Current output preserves the stored result and proposed actions. No assessment export, PDF service, persistence or production test hook was added.

Print layout now allows long answer sections to flow across pages, keeps the answer heading/value with the beginning of its evidence, and sets text widows/orphans. Before this layout fix the maximum-length fixture consumed 36 pages, with large blank areas caused by avoiding breaks inside entire answers. The final fixture consumes 24 pages without losing text.

## Actual Chromium PDF evidence

`scripts/check-print.mjs` drives real headless Chromium **158.0.8127.0** at 1280 × 900 CSS pixels and generates A4 PDFs with 16mm CSS margins. Fixture input uses ordinary visible controls. A one-shot `Date.prototype.toISOString` failure is injected by the QA script to exercise generation recovery; the application contains no failure switch.

- Start, incomplete form, ungenerated Review, initial failure, unchanged editing/failed Review, stale prior Results and stale-plus-invalid Results each produce exactly one page containing only the generic notice.
- Over-limit action (2001 characters) and party (201 characters) each produce only the correction notice. Their text remains editable on screen. Invalid print buttons are disabled.
- An unchanged prior result after failed generation retains its generation date and proposed action and produces a five-page diagnostic. Failure UI is absent from the PDF.
- The long current fixture uses 14 notes at 4000 characters each (one unbroken note), an applicability explanation at 1000, three actions at 2000 each, parties at 200, case reference at 100, location at 200 and obstacle at 2000. It includes all response categories and a fictional marker.
- After changing one note and regenerating, the PDF retains the proposals and unresolved evidence-change review flag. All full note/reason/action/party/profile strings and the complete ordered 14-answer record match extracted PDF text after whitespace normalisation. Generation date, questionnaire/rule versions, rule references, finding categories and validation disclaimer are present. Editing controls, counters, navigation and acknowledgement buttons are absent.
- All 24 pages were rendered and inspected in contact sheets, with enlarged first, interior and last-page checks. No clipped or overlapping text was observed. The notice-only page was also visually inspected. Text extraction supplements visual inspection; it is not the sole layout check.

These are real browser pagination/PDF checks, **not an observation of the browser's native print-preview dialog or a physical printer test**.

## Reproduce

```sh
npm ci
npx playwright install chromium
npm test
npm run build
npm run test:browser
npm run test:print
```

The print script requires Poppler's `pdftotext` and `pdfinfo` on PATH. It writes temporary QA PDFs outside the repository by default. `PRINT_OUTPUT_DIR` selects an output directory; `BROWSER_EXECUTABLE_PATH` can select an installed Chromium binary. As in P1-08, this environment used an external temporary `@sparticuz/chromium@158.0.0` runtime through `BROWSER_RUNTIME_MODULE`; it is not an app dependency.

## Independent review and remaining check

- Ticket pre-review passed with the native-preview requirement explicitly distinguished from PDF generation.
- Independent different-model raw-diff review approved the implementation and PDF evidence, with no blocking code/harness findings. The reviewer independently reran all **85 tests**, the production build and the print harness, confirming notice-only states and the full 24-page record.
- The prior P1-08 keyboard/layout harness also passes at 1280 × 900 and 390 × 900 after this change.
- **Open:** inspect the actual browser print preview of a multipage, long-note diagnostic. The current full browser binary is absent and its normal download was blocked. Cloud-browser Ctrl+P exposed no print-preview UI or target. A temporary older full Chromium/Xorg attempt failed to launch successfully. These attempts do not count as a passed preview check.

To close the remaining check on the candidate preview: load the fictional example, add a long fictional evidence note, complete the review and generate. Choose **Print / Save PDF**, inspect first/interior/last preview pages for complete readable content and hidden controls, and cancel or save. Then open the browser's print shortcut from Start or an unfinished assessment and confirm that only the generic notice appears. Record browser/version, paper size, candidate URL/commit and the observed outcome. Do not infer officer acceptance or methodological validation from this check.

Merge has not been requested. Deployment readiness alone will not close the native-preview criterion.

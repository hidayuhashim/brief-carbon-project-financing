# MVP Architecture

**Capstone:** Enabling Carbon Project Financing to Support Malaysia’s Carbon Market Development.  
**Working MVP name:** Carbon Project Financing Gap Diagnostic.  
**Status:** Phase 1 design independently reviewed under P1-02 on 4 December 2026; software and methodology validation remain separate.  
**Source brief:** `Md file AI.docx`.

## 1. Purpose and boundaries

A browser application helps a Ministry of Economy policy officer record evidence for one carbon project and generate a transparent financing-gap summary for stakeholder validation.

The MVP covers project readiness, revenue certainty, risk allocation and financing structure. It organises reported evidence; it does not certify bankability, determine financing eligibility or establish policy failures.

Version 1 has no accounts, database, backend API, document uploads, AI assessment, external integrations, live prices or cross-project analytics. Developers and financiers contribute through facilitated assessments rather than separate interfaces.

## Delivery phases — agreed 1 December 2026

**Phase 1: Approach 1 — session-only MVP.** Complete and validate the approved assessment flow, deterministic diagnostics, editable follow-up actions and print/PDF output. Data remains in memory; refreshing or closing clears entries. No save/reopen controls, database or accounts are included.

Phase 1 is complete when:
- The questionnaire and rule wording have been agreed for pilot use, with untested assumptions labelled.
- Independent design/ticket and code reviews have been completed and findings addressed.
- Automated tests and the production build pass at the release commit.
- Real-browser checks cover navigation, validation, mobile layout, keyboard access and print output.
- The officer completes a task-based acceptance test and accepts the pilot release.
- Known limitations are documented and the deployed release is verified.

**Phase 2: Approach 2 — file save and reopen.** Begin after Phase 1 completion. Add user-initiated export and import of a structured assessment file, retaining the browser-based architecture. This is planned follow-on work, not implemented functionality.

Before Phase 2 coding, review a small design and ticket set covering a versioned file format, runtime validation, unsupported versions, malformed files, confirmation before replacing active work, evidence handling and regeneration of findings from imported answers. Imported findings must not be trusted as authoritative; recompute them under the applicable supported rules. Define how draft answers and edited follow-ups are preserved. No accounts, database or online storage are implied.

## 2. Technology decisions

| Area | Proposed choice | Reason |
| --- | --- | --- |
| Language | TypeScript with strict type checking | Make answer and finding states explicit |
| UI | React with Vite | Small static browser application |
| State | App-local React state; reducer only if needed | Preserve one assessment across views without additional state libraries |
| Navigation | Local view state | Three views do not require URL routing |
| Styling | Plain CSS with print styles | Responsive and printable output |
| Rules | Pure TypeScript functions | Explainable behaviour independent of UI |
| Verification | Vitest; focused browser checks | Verify meaningful rule and journey behaviour |
| Source | Existing GitHub repository | Keep code and documentation together |
| Hosting | Vercel static deployment | Serve the Vite build without a server |

TypeScript, GitHub and Vercel are confirmed by the brief. React/Vite, plain CSS and App-local state match the existing prototype and are the Phase 1 baseline. No component extraction or state-library migration is required solely to match this document.

## 3. Components and data flow

```mermaid
flowchart TD
    UI["Start, assessment and results views"] --> State["In-memory assessment state"]
    Config["Versioned questions and rules"] --> Engine["Pure diagnostic engine"]
    State --> Engine
    Engine --> Results["Findings and missing information"]
    Results --> UI
    UI --> Print["Browser print or PDF"]
```

The UI records user input in memory. On generation, validation checks the profile, all answers and required explanations. The engine then evaluates a snapshot of those inputs using the configured question and rule versions. The results view combines generated findings with user-entered follow-up actions. Browser printing uses the same summary.

No assessment content is sent to an application server. Normal hosting requests still occur when loading the application.

## 4. User journey

1. Start a blank assessment or explicitly load a fictional example.
2. Enter project profile information.
3. Answer questions in the four dimensions and add evidence notes.
4. Review validation errors and missing information.
5. Generate the diagnostic summary.
6. Review and edit proposed next actions and responsible parties.
7. Return to the form when changes are needed, then regenerate.
8. Print the summary or save it as PDF using the browser.
9. Confirm before clearing the assessment or replacing entered work with the example.

Navigating between views preserves answers. P1-07 provides Resume assessment after Back to the start screen and after cancelled replacement. Generation errors retain draft/result/action state and offer retry, editing or viewing the previous summary. A prior result remains current only when actual recorded inputs match its snapshot, including edits subsequently reverted. Refreshing or closing the page clears the assessment. Show this limitation near the form and before users begin.

## 5. Suggested source structure

```text
src/
  app/
    App.tsx
  components/
    QuestionField.tsx
    EvidenceNote.tsx
    SectionProgress.tsx
    FindingCard.tsx
    ConfirmDialog.tsx
  views/
    StartView.tsx
    AssessmentView.tsx
    ResultsView.tsx
  domain/
    types.ts
    questions.ts
    rules.ts
    validateAssessment.ts
    evaluateAssessment.ts
  data/
    fictionalExample.ts
  styles/
    global.css
    print.css
  tests/
    evaluateAssessment.test.ts
    validateAssessment.test.ts
index.html
package.json
tsconfig.json
vite.config.ts
architecture.md
```

This folder tree is illustrative, not an implementation checklist. Retain `src/App.tsx`, `src/domain.ts` and existing styles where suitable; P1-03 separates approved configuration only. Keep question wording and rule configuration outside React components. Do not add infrastructure for excluded features.

## 6. Domain model

The following types describe the intended design; they are not implemented code.

```typescript
type Dimension =
  | "project-readiness"
  | "revenue-certainty"
  | "risk-allocation"
  | "financing-structure";

type AnswerValue = "yes" | "partly" | "no" | "unknown" | "not-applicable";

interface ProjectProfile {
  caseReference: string;
  projectType: string;
  otherProjectType?: string;
  location: string;
  developmentStage: string;
  reportedFinancingObstacle?: string;
}

interface QuestionDefinition {
  id: string;
  dimension: Dimension;
  prompt: string;
  helpText?: string;
  evidencePrompt?: string;
  ruleFamily: string; // pilot-draft-2/{questionId}; append response code
}

interface Answer {
  questionId: string;
  value: AnswerValue | null;
  evidenceNote: string;
  notApplicableReason: string;
}

interface Assessment {
  project: ProjectProfile;
  answers: Record<string, Answer>;
  isFictional: boolean;
}

type FindingKind =
  | "incomplete-element"
  | "potential-gap"
  | "missing-information";

interface Finding {
  id: string;
  questionId: string;
  ruleId: string;
  dimension: Dimension;
  category: FindingKind;
  kind: string; // presentation label captured at generation
  explanation: string;
  suggestedAction: string;
}

interface FollowUp {
  findingId: string;
  proposedAction: string;
  proposedResponsibleParty: string;
  needsReview: boolean;
}

interface DiagnosticResult {
  generatedAt: string;
  questionnaireVersion: string;
  rulesVersion: string;
  snapshot: Assessment;
  answerRecords: Array<{ question: QuestionDefinition; answer: Answer; ruleId: string; responseCode: string }>;
  findings: Finding[];
  sections: string[];
}
```

P1-05 implements a deeply read-only/frozen generated result in `src/domain.ts`; that source defines the exact runtime field names. Captured question/answer records and rule/action defaults prevent later draft or configuration edits from changing old output. The model above is illustrative; FollowUp.needsReview is implemented in the P1-06 candidate.

Keep follow-up edits separately from generated findings. Stable finding IDs should derive from question ID and finding kind. On regeneration, retain edits only for findings that still exist with that same identity. Remove stale edits for resolved or reclassified findings. For a retained finding, compare its evidence note/applicability reason and all project-profile fields with the previous successful generation snapshot. Any such context change sets `needsReview`; a fictional-marker change also does so. Preserve that flag across repeated regeneration until the user explicitly acknowledges reviewing the action. New findings start unflagged. The P1-06 candidate implements this behaviour; see system design section 10. Retained entries without a previous snapshot are conservatively flagged. All acknowledgement is blocked while any current follow-up exceeds its approved action/party limit; correction retains the input text.

Questionnaire and rule versions identify which draft produced a printed summary. They do not imply that the methodology has been validated.

## 7. Question configuration and validation

`questionnaire-spec.md` (`pilot-draft-2`) is the officer-approved pilot configuration: 14 questions (5 readiness, 3 revenue, 2 risk allocation, 4 financing structure). The P1-03 candidate implements it in shared configuration modules; the original prototype used 11 questions. Its exact wording, helper interpretations, evidence prompts, action prefixes, profile options, limits and response codes take precedence over the illustrative areas below:

| Dimension | Areas to examine |
| --- | --- |
| Project readiness | Cost estimates, relevant rights and approvals, methodology and verification pathway |
| Revenue certainty | Issuance timing, price and volume assumptions, buyer arrangements where relevant |
| Risk allocation | Material delivery, issuance and revenue risks; documented responsibilities |
| Financing structure | Funding amount and timing, proposed sources, repayment or investor-return assumptions where relevant |

Each question supports all five response options and an optional evidence note. A blank answer is an input error, distinct from an explicit Unknown answer. Not applicable requires an explanation. Other project type requires a description.

Required profile fields, project types, stages and field limits are approved in questionnaire-spec.md sections 6–7. Do not request approval of unchanged options again.

Questions should examine one issue at a time. Avoid requiring a particular contract, funding instrument or commercial arrangement for every project.

## 8. Diagnostic engine

Implement `evaluateAssessment` as a pure function over validated assessment data and versioned configuration. It must not perform network requests, mutate answers or depend on React.

| Answer | Output |
| --- | --- |
| Yes | No gap flagged for this question; remain clear that the answer is self-reported |
| Partly | Incomplete element requiring follow-up |
| No | Potential gap requiring validation |
| Unknown | Missing information, listed separately from potential gaps |
| Not applicable | Exclude from findings and display the explanation in the answer record |

Each rule provides an explanation and a suggested action for review. Each finding links back to the question, answer, evidence note and rule ID. Empty evidence notes should display “No supporting evidence recorded”; they must not silently change the answer or prove that a barrier exists.

Use the exact explanations and response-dependent action prefixes in questionnaire-spec.md section 3. Examples of draft action wording include “Clarify the cost estimate and its assumptions” and “Discuss the reported allocation of delivery risk with the relevant parties.” These are untested suggestions, not established remedies.

Do not:

- Produce a numerical score, project ranking or bankability label.
- Treat a No answer as a confirmed financing barrier.
- Infer a root cause or systemic issue from a single response.
- Automatically assign responsibility to an agency.
- Assume government support is needed or that a project qualifies for a programme.

If no potential gaps or incomplete elements are flagged, state that no such issues were identified from the recorded answers. Still show missing information separately and explain that this does not establish investment readiness.

## 9. Results and editing behaviour

The results view contains:

- Project profile, assessment date and a prominent fictional-example label when applicable.
- Potential gaps and incomplete elements grouped by dimension.
- A separate missing-information section.
- Answer, evidence note, rule explanation and proposed next action for each finding.
- Editable proposed actions and responsible parties, clearly identified as user proposals.
- A complete answer record, including Yes and Not applicable responses.
- Questionnaire and rule versions.
- The statement: “This diagnostic organises reported financing gaps for discussion. Findings require stakeholder validation.”

When an assessment answer or project field changes, mark the generated result as out of date. Disable the app print action until regeneration so that printed findings match the recorded inputs. Browser print shortcuts cannot be disabled: P1-09 must render only a clear “No current diagnostic summary” notice for a start, unfinished, failed-without-result or stale state, rather than an old summary or partial assessment. A current result prints its snapshot and follow-ups, including unresolved review flags. Invalid action/party fields block the app print action; browser shortcuts print a correction notice until fixed (P1-06/P1-09). Edits to follow-up actions update the printable summary directly.

Use only the current generated input snapshot in the results display. Do not combine an old result with subsequently edited answers.

## 10. State and privacy

All assessment data and follow-up edits remain in browser memory. Do not use localStorage, sessionStorage, IndexedDB, cookies or remote persistence for project content in version 1.

Do not log assessment answers or evidence notes to the console, analytics or error-reporting services. Do not place project content in URLs. Render notes as plain text rather than HTML.

The public source repository and bundled fictional example must contain no confidential project evidence. Use anonymised case references during the pilot. No application secrets or API keys are required.

## 11. Accessibility and printing

Use labelled controls, grouped radio options, visible keyboard focus, text status labels and validation messages next to the relevant inputs. Move focus to the error summary or new view heading after navigation where appropriate.

Support laptop and mobile layouts. Colour must supplement text rather than carry meaning alone.

Use a print stylesheet and `window.print()`. Hide navigation and editing controls, retain evidence and follow-up text, wrap long notes and avoid clipped content. Printing or saving a PDF is a user action; do not claim a PDF was saved automatically.

## 12. Deployment

Proposed package scripts are `dev`, `build`, `preview` and `test`.

1. Implement the application in this GitHub repository.
2. Install dependencies with a committed lockfile.
3. Run focused tests and the production build.
4. Connect the repository to Vercel when deployment is requested.
5. Use the Vite preset, build command `npm run build` and output directory `dist`.
6. Check the deployed blank-assessment and fictional-example journeys, including printing.

Run TypeScript checking as part of the build. No server functions, database or environment variables are required. With local view state, deep-link routing rewrites are unnecessary.

The existing prototype and specification were merged to main in PR #2 at the user’s request. Vercel preview readiness was previously recorded; a main-branch merge may trigger the connected deployment. That does not establish pilot acceptance. Preserve existing audience settings, and verify the exact deployment and release checks under P1-12.

## 13. Verification and pilot

Automated checks should cover meaningful diagnostic behaviour:

- Unknown is missing information and never a confirmed gap.
- Not applicable requires an explanation and produces no gap finding.
- No and Partly produce the intended distinct finding kinds.
- Yes does not establish investment readiness.
- Findings preserve question and rule traceability.
- Regeneration resolves changed findings and removes stale follow-up edits.
- A previously generated result cannot be printed after input changes until regenerated.

Manual journey checks should cover blank and fictional cases, section navigation, error handling, editing, clear confirmation, keyboard access, narrow screens and print output.

Pilot validation is separate from software correctness. Use selected anonymised cases and developer and financier feedback to assess whether questions are understood, findings reflect the reported financing obstacle and suggested actions help follow-up discussions. Record challenged findings and revise the questions and rules.

The proposed 10–15 minute completion target is untested. The four dimensions, question wording, response interpretation and suggested actions remain hypotheses to validate.

## 14. Relationship to capstone policy analysis

The MVP produces structured case evidence for subsequent analysis. It cannot establish recurring or systemic barriers on its own.

Outside the application, the officer should validate whether a flagged issue actually delayed financing, investigate causes, review existing support and distinguish commercial project issues from matters potentially requiring policy or institutional action. Consider public intervention only where evidence supports a relevant gap and a suitable response.

Do not add cross-case dashboards, support-programme matching or automated policy recommendations to version 1.

## 15. Decisions and remaining validation

- Baseline: Ministry of Economy policy officer, professional-English interface, session-only Phase 1 and existing React/Vite App-local state.
- Officer-approved: the 14-question pilot specification, profile options and limits; see questionnaire-spec.md.
- Independent design review and dispositions: docs/ticket-02-review.md.
- Stakeholder validation of questions and suggested actions, and selection of anonymised cases, remain outstanding research work; they do not prevent implementing the labelled draft with fictional inputs.
- Software review, real-browser verification and user acceptance remain P1-03 through P1-12 work.

Keep these decisions within the agreed MVP scope.

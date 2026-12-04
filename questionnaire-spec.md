# Pilot questionnaire specification — Ticket P1-01

**Capstone:** Enabling Carbon Project Financing to Support Malaysia’s Carbon Market Development.  
**Specification:** pilot-draft-2.  
**Status:** Officer-approved for pilot implementation on 1 December 2026; independent specification review completed under P1-02 on 4 December 2026; stakeholder validation pending; implemented and independently reviewed under P1-03; deployment verification is separate.  
**Scope:** Phase 1 session-only MVP, consistent with the existing brief.  
**Authority:** After receiving the drafted specification in PR #2, the user stated “Approved. Start build of ticket 1.” on 1 December 2026. This records officer approval of the pilot specification, including its wording, profile options and proposed limits. It does not constitute independent review or stakeholder validation.

## 1. Purpose and completion boundary

The officer records what is known for one project and generates a transparent discussion summary. The questionnaire assesses reported information and arrangements. It does not certify bankability, prove lender requirements are met, establish legal compliance or diagnose systemic failures.

The existing brief remains the scope authority. No new screens, accounts, storage, uploads, scoring, AI, financial modelling or institutional assignments are introduced. Every question has the same five responses and an optional evidence note. Not applicable requires an explanation.

This document completes the specification work for Ticket 01. Officer agreement on the concrete wording and limits is recorded. Independent specification/design review was completed under Ticket 02 on 4 December 2026; see docs/ticket-02-review.md. The P1-03 candidate implements the reviewed configuration. Deployment of this candidate must be verified separately; the earlier deployed prototype used 11 questions.

## 2. Instructions shown to the assessor

Answer for the project’s current development stage, using the information available at the time of assessment. Record document or interview references and dates in the evidence note where available. Identify partial coverage, outstanding steps, and conflicting accounts explicitly.

Use Unknown if you cannot establish the answer. Do not select No merely because a document was not supplied. Use No where the respondent explicitly reports that the stated information or arrangement is absent. Keep interview claims distinguishable from documents actually examined.

A Yes answer is self-reported and is not independent verification. Not applicable describes relevance, not lack of information. Earlier-stage projects may have unresolved elements without those elements constituting a financing barrier.

## 3. Common response and output contract

The following applies to **every row in the question matrix**.

| Value | Meaning | Generated output | Interpretation |
| --- | --- | --- | --- |
| Yes | The stated information or arrangement is recorded for the relevant scope | No finding for that question | Self-reported; no assurance about adequacy, accuracy or financing |
| Partly | Some relevant elements are recorded, while named elements remain unresolved | Incomplete element | Establish what is incomplete and whether it affects financing |
| No | The respondent reports that the stated information or arrangement is absent | Potential gap — requires validation | Validate reported absence and its actual financing effect |
| Unknown | Available information does not support an answer | Missing information | Obtain clarification before concluding that an element is absent |
| Not applicable | The question is not relevant to this case/stage, with a reason | Excluded from findings; retain in answer record | Applicability decision remains reviewable |
| Blank | No response selected | Input error | Block progression; never convert to Unknown |

### Exact finding explanation templates

- **Partly:** “An incomplete element is reported for: {question}. Clarify what remains unresolved and whether it affects financing.”
- **No:** “A potential gap is reported for: {question}. Validate the reported absence, whether it delays financing, and the underlying cause.”
- **Unknown:** “Information is missing for: {question}. This does not establish that a financing barrier exists.”

Display the recorded question, response and evidence note, plus the rule identifier. No evidence note displays “No supporting evidence recorded.” Do not change the response automatically because the note is empty.

### Rule and action selection

Rule identifiers are `pilot-draft-2/{questionId}/{responseCode}`, using stable codes `yes`, `partly`, `no`, `unknown`, `not-applicable`. Question and rule versions must be captured in results.

The matrix provides a **draft follow-up suggestion**, not a determined remedy:
- Partly: prefix the matrix action with “For review:”.
- No: prefix with “First validate the reported absence and whether it affects financing. Then, if relevant:”.
- Unknown: prefix with “Request information before concluding there is a gap:”.
- Yes and Not applicable: no automatic finding or suggested action.

All suggested actions remain editable; proposed responsible party defaults to “To be discussed”. No referral or assignment is made. The software does not infer a stakeholder’s legal mandate.

## 4. Question matrix

14 questions: Project readiness 5, Revenue certainty 3, Risk allocation 2, Financing structure 4. Each uses the common response/output contract in section 3; the row-specific interpretation must be reflected in helper text or rule explanation. Evidence examples are prompts, not mandatory uploads or an exhaustive checklist.

### PR-01 — Project readiness

**Question:** Are the project’s development costs estimated and documented?  
**Evidence prompt:** Cost estimate or budget; source/date, included stages and omitted costs. Consider preparation, implementation, monitoring and verification.  
**Interpretation:** Costs are an aggregate estimate: Yes covers all currently relevant stages; Partly means named omissions or incomplete assumptions.  
**Suggested follow-up:** Clarify the estimate, assumptions and omitted costs with the developer.  
**Legacy mapping:** `cost`.  
**Responses and classification:** All five responses and the common mapping in section 3.  
**Rule family:** `pilot-draft-2/PR-01/{responseCode}`.

### PR-02 — Project readiness

**Question:** Are the rights needed to undertake the proposed project documented?  
**Evidence prompt:** Anonymised document reference for applicable land/use or project rights; what is documented and what remains unresolved.  
**Interpretation:** Record the reported position, not a legal determination or ownership certification.  
**Suggested follow-up:** Clarify the applicable project rights and obtain the available supporting references.  
**Legacy mapping:** `rights (rights portion)`.  
**Responses and classification:** All five responses and the common mapping in section 3.  
**Rule family:** `pilot-draft-2/PR-02/{responseCode}`.

### PR-03 — Project readiness

**Question:** Is the status of relevant project approvals documented?  
**Evidence prompt:** Approval checklist/status note; distinguish required, applied for, obtained and unresolved approvals.  
**Interpretation:** Yes means the status is documented; it does not mean every approval has been obtained. Explain outstanding approvals in the note.  
**Suggested follow-up:** Clarify the approval status and discuss outstanding steps and any reported financing effect.  
**Legacy mapping:** `rights (approvals portion)`.  
**Responses and classification:** All five responses and the common mapping in section 3.  
**Rule family:** `pilot-draft-2/PR-03/{responseCode}`.

### PR-04 — Project readiness

**Question:** Is the proposed carbon-credit methodology documented?  
**Evidence prompt:** Methodology name/version or candidate approach; selection rationale and unresolved applicability questions.  
**Interpretation:** A documented proposal is not confirmation of methodology eligibility or approval.  
**Suggested follow-up:** Clarify the proposed methodology and any unresolved applicability questions.  
**Legacy mapping:** `method (methodology portion)`.  
**Responses and classification:** All five responses and the common mapping in section 3.  
**Rule family:** `pilot-draft-2/PR-04/{responseCode}`.

### PR-05 — Project readiness

**Question:** Is the proposed validation and verification pathway documented?  
**Evidence prompt:** Proposed standard/process and stages, technical-provider involvement and unresolved arrangements.  
**Interpretation:** Evaluate the documented pathway for the current stage; an appointed verifier is not required in every case.  
**Suggested follow-up:** Clarify the proposed validation and verification steps, responsibilities and unresolved arrangements.  
**Legacy mapping:** `method (pathway portion)`.  
**Responses and classification:** All five responses and the common mapping in section 3.  
**Rule family:** `pilot-draft-2/PR-05/{responseCode}`.

### RC-01 — Revenue certainty

**Question:** Is the expected timing of first credit issuance documented?  
**Evidence prompt:** Timeline, source/date, dependencies and uncertainty; record a proposed range if a date is not yet credible.  
**Interpretation:** Yes describes a documented expectation, not a guaranteed issuance date.  
**Suggested follow-up:** Clarify the expected issuance timeline, dependencies and reasons it could change.  
**Legacy mapping:** `issuance`.  
**Responses and classification:** All five responses and the common mapping in section 3.  
**Rule family:** `pilot-draft-2/RC-01/{responseCode}`.

### RC-02 — Revenue certainty

**Question:** Are the assumptions used to estimate carbon revenue documented?  
**Evidence prompt:** Revenue forecast or assumptions note covering price, volume and timing; source/date and uncertainty.  
**Interpretation:** These are components of one forecast. Use Partly if one relevant component is missing; identify it in the note.  
**Suggested follow-up:** Document missing revenue assumptions and discuss their uncertainty with relevant parties.  
**Legacy mapping:** `revenue`.  
**Responses and classification:** All five responses and the common mapping in section 3.  
**Rule family:** `pilot-draft-2/RC-02/{responseCode}`.

### RC-03 — Revenue certainty

**Question:** Is the proposed approach to selling carbon credits documented?  
**Evidence prompt:** Sales strategy, buyer discussions, expressions of interest or contract references where available; distinguish their status.  
**Interpretation:** No mandatory buyer or offtake contract is assumed. A documented spot-sales strategy may answer Yes; buyer demand is not thereby verified.  
**Suggested follow-up:** Clarify the proposed sales approach and the strength of any supporting buyer evidence.  
**Legacy mapping:** `buyers`.  
**Responses and classification:** All five responses and the common mapping in section 3.  
**Rule family:** `pilot-draft-2/RC-03/{responseCode}`.

### RA-01 — Risk allocation

**Question:** Are the project’s material financing-related risks identified and recorded?  
**Evidence prompt:** Risk note/register; consider delivery, issuance and revenue risks, relevance and remaining uncertainty.  
**Interpretation:** A single risk-register question is retained to avoid repeated prompts. Partly applies when relevant risk categories remain unexamined; name them. This is not assurance of completeness.  
**Suggested follow-up:** Discuss the identified and unexamined risks and their possible financing implications.  
**Legacy mapping:** `risks`.  
**Responses and classification:** All five responses and the common mapping in section 3.  
**Rule family:** `pilot-draft-2/RA-01/{responseCode}`.

### RA-02 — Risk allocation

**Question:** Is the proposed allocation of the identified risks documented?  
**Evidence prompt:** Risk allocation table, draft terms or agreements; identify proposed risk bearers and unresolved allocations.  
**Interpretation:** Proposed allocation need not be contractually agreed. If RA-01 is No/Unknown and there is no allocation information, select Unknown here, not Not applicable by default.  
**Suggested follow-up:** Clarify who is proposed to manage or bear each risk and which allocations remain unresolved.  
**Legacy mapping:** `allocation`.  
**Responses and classification:** All five responses and the common mapping in section 3.  
**Rule family:** `pilot-draft-2/RA-02/{responseCode}`.

### FS-01 — Financing structure

**Question:** Is the amount of funding required documented?  
**Evidence prompt:** Funding requirement or cost/cash-flow schedule, currency, basis and exclusions.  
**Interpretation:** An estimate may qualify if its basis is recorded; do not infer that all costs are financed.  
**Suggested follow-up:** Clarify the funding amount, basis and any exclusions.  
**Legacy mapping:** `funding (amount portion)`.  
**Responses and classification:** All five responses and the common mapping in section 3.  
**Rule family:** `pilot-draft-2/FS-01/{responseCode}`.

### FS-02 — Financing structure

**Question:** Is the timing of funding requirements documented?  
**Evidence prompt:** Cash-flow or funding schedule; identify pre-issuance needs and dependencies.  
**Interpretation:** This tests the funding schedule, separately from the amount or expected revenue date.  
**Suggested follow-up:** Clarify when funding is needed, including before first expected revenue.  
**Legacy mapping:** `funding (timing portion)`.  
**Responses and classification:** All five responses and the common mapping in section 3.  
**Rule family:** `pilot-draft-2/FS-02/{responseCode}`.

### FS-03 — Financing structure

**Question:** Are proposed funding sources identified and recorded?  
**Evidence prompt:** Funding plan or engagement note; distinguish possible sources, discussions and commitments.  
**Interpretation:** Yes may identify potential sources without any commitment. It does not establish access, eligibility or financing success.  
**Suggested follow-up:** Discuss proposed sources and the conditions or information still needed.  
**Legacy mapping:** `sources`.  
**Responses and classification:** All five responses and the common mapping in section 3.  
**Rule family:** `pilot-draft-2/FS-03/{responseCode}`.

### FS-04 — Financing structure

**Question:** Are the repayment or investor-return assumptions for the proposed financing approach documented?  
**Evidence prompt:** Indicative terms/cash-flow assumptions appropriate to the instrument; relevant revenue reliance and uncertainty.  
**Interpretation:** Loan repayment and equity returns are alternatives by instrument, not universal requirements. A grant-only structure may be Not applicable with a reason. An undecided structure generally warrants Unknown.  
**Suggested follow-up:** Clarify the return or repayment assumptions relevant to the proposed financing approach.  
**Legacy mapping:** `returns`.  
**Responses and classification:** All five responses and the common mapping in section 3.  
**Rule family:** `pilot-draft-2/FS-04/{responseCode}`.

## 5. Review of compound questions and identity changes

| Existing ID | Decision | Reason |
| --- | --- | --- |
| cost | Retain as PR-01 | One cost-estimate object; specify relevant stages and identify omissions |
| rights | Split into PR-02 and PR-03 | Rights documentation and approval status can differ |
| method | Split into PR-04 and PR-05 | Methodology selection and verification pathway can differ |
| issuance | Retain as RC-01 | One expected milestone |
| revenue | Retain as RC-02 | One forecast with price/volume/timing components; Partly identifies missing components |
| buyers | Retain as RC-03 | One sales approach; no particular contract required |
| risks | Retain and clarify as RA-01 | One risk register; helper explicitly identifies unexamined risk categories |
| allocation | Retain as RA-02 | One allocation record; note differences by risk and proposed vs agreed status |
| funding | Split into FS-01 and FS-02 | Amount may be known while the schedule remains unknown |
| sources | Retain as FS-03 | Distinguish proposed sources from commitments |
| returns | Retain as FS-04 | Repayment and equity returns are instrument-dependent alternatives |

The specification introduces stable IDs PR/RC/RA/FS to identify its new version explicitly. Legacy IDs remain a mapping reference only. Do not automatically copy an old compound response into both new questions. The revised fictional case must provide independent answers.

Phase 1 has no saved-assessment import, so no migration feature is needed. Existing printed summaries retain their original versions; never reinterpret them as the new questionnaire.

## 6. Profile fields and options

| Field | Required? | Options / rule |
| --- | --- | --- |
| Case reference | Yes | Anonymised reference preferred; free text |
| Project type | Yes | Mangrove restoration; Forestry / ecosystem restoration; Waste / methane; Industrial emissions reduction; Other |
| Other project type | When Other selected | Free-text description |
| State or location | Yes | Free text; broad or anonymised location accepted |
| Development stage | Yes | Concept; Feasibility; Development / approvals; Implementation; Issuance / operation |
| Reported financing obstacle | No | Free text: describe the reported stalled step if known; not a prerequisite for using the tool |

These are proposed pilot options retained from the prototype, not a formal taxonomy or assertion that every category can generate eligible credits. Other supports unlisted project types.

Do not infer rights, approvals, financing readiness or credit eligibility from the selected stage or project type. No extra contact details, financial amounts or identity fields are required.

## 7. Proposed field limits

These are usability defaults for review, not established research requirements.

| Field | Maximum characters |
| --- | ---: |
| Case reference | 100 |
| Other project type | 200 |
| Location | 200 |
| Reported financing obstacle | 2,000 |
| Evidence note per question | 4,000 |
| Not applicable explanation | 1,000 |
| Edited proposed action | 2,000 |
| Proposed responsible party | 200 |

Use JavaScript string length consistently in validation and any displayed counters. Trim outer whitespace to assess required text, without rewriting the entered evidence. Reject whitespace-only required fields. For over-limit input, show the limit and retain the entered value so the officer can edit it; do not silently truncate or discard text. Native controls must not prevent pasting by silently clipping to the limit.

All configured questions require a response; optional notes remain optional. A Not applicable reason must contain non-whitespace text. Validate selected options against the allowed sets. These requirements are for later implementation tickets, not changes made by this documentation ticket.

## 8. Evidence handling and edge cases

| Situation | Required handling |
| --- | --- |
| No document supplied and no clear respondent statement | Unknown; record what is missing |
| Respondent explicitly reports no estimate exists | No for the estimate question; note interview source/date if available |
| Interview claim is available but document not examined | Record the claim and verification limitation; do not label it independently verified |
| Conflicting sources prevent a defensible answer | Unknown; note conflict and seek clarification |
| Aggregate estimate excludes a relevant cost category | Partly; name the omission |
| Approval status documented, approval still pending | PR-03 can be Yes; note outstanding approval. No inferred readiness conclusion |
| Proposed grant financing with no repayment or investor return | FS-04 may be Not applicable with explanation |
| Financing structure not yet decided | FS-04 generally Unknown, not automatically Not applicable |
| No risks recorded and allocation also not known | RA-01 No if absence explicitly reported; RA-02 Unknown |
| All Yes | No findings from responses; explicitly state this does not establish investment readiness |
| All Unknown | Missing-information list; no confirmed barriers or readiness conclusion |
| Not applicable | Display reason in complete answer record and print output |
| No known obstacle entered | Assessment still allowed; no financing stall invented |

A documented but unfavourable condition may answer Yes to a documentation question. The officer must record that condition in notes and investigate it; the draft rules do not reliably detect every substantive financing constraint. This limitation must remain explicit in pilot guidance and validation.

## 9. Interpretation boundaries and output wording

Required summary text:

> This diagnostic organises reported financing gaps for discussion. Findings require stakeholder validation.

Also state that answers remain self-reported and that no flagged gaps does not establish investment readiness.

No numeric score, rank, financing eligibility, bankability certificate, verified legal status or automatic public-support recommendation is generated. Potential project-specific issues are not labelled systemic barriers from one case.

Confirming an actual financing barrier requires evidence of a stalled financing milestone and stakeholder validation. Assessing causes, existing support and policy implications remains officer-led analysis outside this MVP. A project that is early in development may legitimately have incomplete information.

## 10. Fictional-case acceptance examples

All examples below are invented solely to verify output behaviour.

| Case input | Expected result |
| --- | --- |
| PR-01 Partly: verification costs not estimated | Incomplete element; request clarification of omitted costs |
| RC-01 Unknown: timeline unavailable | Missing information; no confirmed issuance barrier |
| FS-03 No: respondent reports no funding sources identified | Potential gap requiring validation; no automatic government assignment |
| PR-03 Yes: status checklist records an outstanding approval | No automatic finding from this answer; outstanding approval retained in notes |
| FS-04 Not applicable with grant-only explanation | No finding; applicability reason appears in record |
| PR-01 blank | Block progression with a response-required message |
| PR-02 Not applicable without reason | Block progression with an explanation-required message |

Future tests must verify question IDs, version capture, all response types, no-gap and all-Unknown summaries, and representative length boundaries. This ticket changes documentation only; no executable tests are claimed.

## 11. Assumptions to validate

- The four dimensions and 14-question set adequately support facilitated pilot discussions.
- Users understand the distinction between recorded information and financing adequacy.
- Optional evidence notes are sufficient for traceability without structured source fields.
- Profile categories and proposed character limits fit actual anonymised cases.
- Risk categories can be handled in one register question without losing useful detail.
- Suggested actions are useful and do not imply fixed stakeholder duties.
- Any 10–15 minute completion expectation remains an untested target.

Review selected anonymised cases with the officer and seek developer/financier feedback where feasible. Record misunderstandings, irrelevant questions and challenged findings. Revise versions after material changes; do not invent stakeholder agreement.

## 12. Decision and review record

| Item | Status |
| --- | --- |
| Existing brief and session-only Phase 1 scope | Agreed in conversation |
| Authority to draft Ticket 01 using the proposed approach | Confirmed by user |
| 14-question wording and matrix | Officer-approved for pilot implementation, 1 December 2026 |
| Profile options and numeric limits | Officer-approved for pilot implementation, 1 December 2026 |
| Independent ticket/specification review | Completed under P1-02, 4 December 2026; separate gpt-6.2-astra reviewer; see docs/ticket-02-review.md |
| Stakeholder validation | Pending |
| Implementation/deployment of this specification | P1-03 implements the 14 questions; independent code review passed; deployment verification is separate |

The specification deliverable is officer-approved and its independent review gate is complete under P1-02. Ticket 03 implements the reviewed configuration. Stakeholder validation remains pending. Do not ask the officer to reapprove unchanged wording or limits.

## 13. Historical builder verification — 1 December 2026

Resumed from commit `07df13a` on `docs/ticket-01-questionnaire`. Structural checks passed for:

- 14 unique, ordered question IDs across the agreed dimension counts: 5 readiness, 3 revenue, 2 risk allocation and 4 financing structure.
- Every question's wording, evidence prompt, interpretation, suggested follow-up, legacy mapping, response-contract reference and versioned rule family.
- The five response meanings and separate blank-response handling.
- Mapping of all 11 legacy question IDs, including the three split questions.
- A documentation-only diff against `feat/clickable-mockup`: `questionnaire-spec.md` and `docs/phase-1-tickets.md` only.

These are builder completeness checks, not an independent review or methodological validation. No runtime tests were run because application files are unchanged. Officer approval remains recorded; independent review and stakeholder validation remain pending. The application still uses the original 11-question configuration until P1-03.

## 14. Independent specification review — 4 December 2026

A separate gpt-6.2-astra reviewer read this specification together with the original brief, architecture, system design and ticket plan, then checked the raw alignment diff and all R01–R08 dispositions. The reviewer approved P1-02 closure and the outstanding P1-01 specification review. No question wording, response mapping, profile option or numeric field limit changed. See docs/ticket-02-review.md. The section 13 pending-review statement describes the historical 1 December state, not the current status. At the time of the P1-02 review, stakeholder validation and P1-03 implementation were pending. The P1-03 candidate now implements the approved configuration; stakeholder validation remains pending.

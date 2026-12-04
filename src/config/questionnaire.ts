// Approved source: questionnaire-spec.md, pilot-draft-2. Do not migrate legacy compound answers.
export const QUESTIONNAIRE_VERSION = "pilot-draft-2";
export const sections = ["Project readiness", "Revenue certainty", "Risk allocation", "Financing structure"] as const;
export const responses = [
  {label: "Yes", code: "yes", meaning: "The stated information or arrangement is recorded for the relevant scope"},
  {label: "Partly", code: "partly", meaning: "Some relevant elements are recorded, while named elements remain unresolved"},
  {label: "No", code: "no", meaning: "The respondent reports that the stated information or arrangement is absent"},
  {label: "Unknown", code: "unknown", meaning: "Available information does not support an answer"},
  {label: "Not applicable", code: "not-applicable", meaning: "The question is not relevant to this case/stage, with a reason"},
] as const;
export type Choice = typeof responses[number]["label"];
export const choices = responses.map(response => response.label);
export function responseCode(choice: Choice) {
  return responses.find(response => response.label === choice)!.code;
}
export type Question = {
  id: string;
  section: number;
  prompt: string;
  evidencePrompt: string;
  interpretation: string;
  action: string;
};

export const assessorInstructions = ["Answer for the project’s current development stage, using the information available at the time of assessment. Record document or interview references and dates in the evidence note where available. Identify partial coverage, outstanding steps, and conflicting accounts explicitly.", "Use Unknown if you cannot establish the answer. Do not select No merely because a document was not supplied. Use No where the respondent explicitly reports that the stated information or arrangement is absent. Keep interview claims distinguishable from documents actually examined.", "A Yes answer is self-reported and is not independent verification. Not applicable describes relevance, not lack of information. Earlier-stage projects may have unresolved elements without those elements constituting a financing barrier."] as const;

export const questions: readonly Question[] = [
  {
    "id": "PR-01",
    "section": 0,
    "prompt": "Are the project’s development costs estimated and documented?",
    "evidencePrompt": "Cost estimate or budget; source/date, included stages and omitted costs. Consider preparation, implementation, monitoring and verification.",
    "interpretation": "Costs are an aggregate estimate: Yes covers all currently relevant stages; Partly means named omissions or incomplete assumptions.",
    "action": "Clarify the estimate, assumptions and omitted costs with the developer."
  },
  {
    "id": "PR-02",
    "section": 0,
    "prompt": "Are the rights needed to undertake the proposed project documented?",
    "evidencePrompt": "Anonymised document reference for applicable land/use or project rights; what is documented and what remains unresolved.",
    "interpretation": "Record the reported position, not a legal determination or ownership certification.",
    "action": "Clarify the applicable project rights and obtain the available supporting references."
  },
  {
    "id": "PR-03",
    "section": 0,
    "prompt": "Is the status of relevant project approvals documented?",
    "evidencePrompt": "Approval checklist/status note; distinguish required, applied for, obtained and unresolved approvals.",
    "interpretation": "Yes means the status is documented; it does not mean every approval has been obtained. Explain outstanding approvals in the note.",
    "action": "Clarify the approval status and discuss outstanding steps and any reported financing effect."
  },
  {
    "id": "PR-04",
    "section": 0,
    "prompt": "Is the proposed carbon-credit methodology documented?",
    "evidencePrompt": "Methodology name/version or candidate approach; selection rationale and unresolved applicability questions.",
    "interpretation": "A documented proposal is not confirmation of methodology eligibility or approval.",
    "action": "Clarify the proposed methodology and any unresolved applicability questions."
  },
  {
    "id": "PR-05",
    "section": 0,
    "prompt": "Is the proposed validation and verification pathway documented?",
    "evidencePrompt": "Proposed standard/process and stages, technical-provider involvement and unresolved arrangements.",
    "interpretation": "Evaluate the documented pathway for the current stage; an appointed verifier is not required in every case.",
    "action": "Clarify the proposed validation and verification steps, responsibilities and unresolved arrangements."
  },
  {
    "id": "RC-01",
    "section": 1,
    "prompt": "Is the expected timing of first credit issuance documented?",
    "evidencePrompt": "Timeline, source/date, dependencies and uncertainty; record a proposed range if a date is not yet credible.",
    "interpretation": "Yes describes a documented expectation, not a guaranteed issuance date.",
    "action": "Clarify the expected issuance timeline, dependencies and reasons it could change."
  },
  {
    "id": "RC-02",
    "section": 1,
    "prompt": "Are the assumptions used to estimate carbon revenue documented?",
    "evidencePrompt": "Revenue forecast or assumptions note covering price, volume and timing; source/date and uncertainty.",
    "interpretation": "These are components of one forecast. Use Partly if one relevant component is missing; identify it in the note.",
    "action": "Document missing revenue assumptions and discuss their uncertainty with relevant parties."
  },
  {
    "id": "RC-03",
    "section": 1,
    "prompt": "Is the proposed approach to selling carbon credits documented?",
    "evidencePrompt": "Sales strategy, buyer discussions, expressions of interest or contract references where available; distinguish their status.",
    "interpretation": "No mandatory buyer or offtake contract is assumed. A documented spot-sales strategy may answer Yes; buyer demand is not thereby verified.",
    "action": "Clarify the proposed sales approach and the strength of any supporting buyer evidence."
  },
  {
    "id": "RA-01",
    "section": 2,
    "prompt": "Are the project’s material financing-related risks identified and recorded?",
    "evidencePrompt": "Risk note/register; consider delivery, issuance and revenue risks, relevance and remaining uncertainty.",
    "interpretation": "A single risk-register question is retained to avoid repeated prompts. Partly applies when relevant risk categories remain unexamined; name them. This is not assurance of completeness.",
    "action": "Discuss the identified and unexamined risks and their possible financing implications."
  },
  {
    "id": "RA-02",
    "section": 2,
    "prompt": "Is the proposed allocation of the identified risks documented?",
    "evidencePrompt": "Risk allocation table, draft terms or agreements; identify proposed risk bearers and unresolved allocations.",
    "interpretation": "Proposed allocation need not be contractually agreed. If RA-01 is No/Unknown and there is no allocation information, select Unknown here, not Not applicable by default.",
    "action": "Clarify who is proposed to manage or bear each risk and which allocations remain unresolved."
  },
  {
    "id": "FS-01",
    "section": 3,
    "prompt": "Is the amount of funding required documented?",
    "evidencePrompt": "Funding requirement or cost/cash-flow schedule, currency, basis and exclusions.",
    "interpretation": "An estimate may qualify if its basis is recorded; do not infer that all costs are financed.",
    "action": "Clarify the funding amount, basis and any exclusions."
  },
  {
    "id": "FS-02",
    "section": 3,
    "prompt": "Is the timing of funding requirements documented?",
    "evidencePrompt": "Cash-flow or funding schedule; identify pre-issuance needs and dependencies.",
    "interpretation": "This tests the funding schedule, separately from the amount or expected revenue date.",
    "action": "Clarify when funding is needed, including before first expected revenue."
  },
  {
    "id": "FS-03",
    "section": 3,
    "prompt": "Are proposed funding sources identified and recorded?",
    "evidencePrompt": "Funding plan or engagement note; distinguish possible sources, discussions and commitments.",
    "interpretation": "Yes may identify potential sources without any commitment. It does not establish access, eligibility or financing success.",
    "action": "Discuss proposed sources and the conditions or information still needed."
  },
  {
    "id": "FS-04",
    "section": 3,
    "prompt": "Are the repayment or investor-return assumptions for the proposed financing approach documented?",
    "evidencePrompt": "Indicative terms/cash-flow assumptions appropriate to the instrument; relevant revenue reliance and uncertainty.",
    "interpretation": "Loan repayment and equity returns are alternatives by instrument, not universal requirements. A grant-only structure may be Not applicable with a reason. An undecided structure generally warrants Unknown.",
    "action": "Clarify the return or repayment assumptions relevant to the proposed financing approach."
  }
];

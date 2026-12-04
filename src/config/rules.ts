import {responseCode, type Choice, type Question} from "./questionnaire";

export const RULES_VERSION = "pilot-draft-2";
export const DEFAULT_RESPONSIBLE_PARTY = "To be discussed";
export const kinds = {
  Partly: "Incomplete element",
  No: "Potential gap — requires validation",
  Unknown: "Missing information",
} as const;
export type FindingResponse = keyof typeof kinds;
export const findingCategories = {
  Partly: "incomplete-element",
  No: "potential-gap",
  Unknown: "missing-information",
} as const;
export type FindingKind = typeof findingCategories[FindingResponse];
export const explanationTemplates = {
  Partly: "An incomplete element is reported for: {question}. Clarify what remains unresolved and whether it affects financing.",
  No: "A potential gap is reported for: {question}. Validate the reported absence, whether it delays financing, and the underlying cause.",
  Unknown: "Information is missing for: {question}. This does not establish that a financing barrier exists.",
} as const;
export const actionPrefixes = {
  Partly: "For review:",
  No: "First validate the reported absence and whether it affects financing. Then, if relevant:",
  Unknown: "Request information before concluding there is a gap:",
} as const;
export function ruleId(questionId: string, response: Choice) {
  return `${RULES_VERSION}/${questionId}/${responseCode(response)}`;
}
export function findingExplanation(question: Question, response: FindingResponse) {
  return explanationTemplates[response].replace("{question}", question.prompt);
}
export function suggestedAction(question: Question, response: FindingResponse): string;
export function suggestedAction(question: Question, response: Choice): string | null;
export function suggestedAction(question: Question, response: Choice) {
  return response === "Yes" || response === "Not applicable"
    ? null
    : `${actionPrefixes[response]} ${question.action}`;
}

import {questions, type Choice, type Question} from "./config/questionnaire";
import {kinds, findingExplanation, suggestedAction, DEFAULT_RESPONSIBLE_PARTY, type FindingResponse} from "./config/rules";
import {fictionalExample} from "./data/fictionalExample";
export {sections, choices, questions, type Choice, type Question} from "./config/questionnaire";
export {kinds} from "./config/rules";
export type Answer = { value: Choice | ""; note: string; reason: string };
export type Profile = { reference: string; type: string; other: string; location: string; stage: string; obstacle: string };
export type Assessment = { profile: Profile; answers: Record<string, Answer>; fictional: boolean };
export type Finding = { id: string; question: Question; answer: Answer & {value: FindingResponse}; kind: string; explanation: string };
export function blank(): Assessment {
 return {profile:{reference:"",type:"",other:"",location:"",stage:"",obstacle:""},answers:Object.fromEntries(questions.map(q=>[q.id,{value:"",note:"",reason:""}])),fictional:false};
}
export const example = fictionalExample;
export function validate(a: Assessment, step?: number): Record<string,string> {
 const errors: Record<string,string>={};
 if (step===undefined || step===0) {
  for (const key of ["reference","type","location","stage"] as const) if(!a.profile[key].trim()) errors[key]="Please complete this field.";
  if(a.profile.type==="Other" && !a.profile.other.trim()) errors.other="Please describe the project type.";
 }
 for (const q of questions.filter(q=>step===undefined || q.section===step-1)) {
  const answer=a.answers[q.id];
  if(!answer?.value) errors[q.id]="Choose an answer. Select Unknown if information is unavailable.";
  else if(answer.value==="Not applicable" && !answer.reason.trim()) errors[q.id]="Explain why this question does not apply.";
 }
 return errors;
}
export function evaluate(a:Assessment):Finding[] {
 if(Object.keys(validate(a)).length) throw new Error("Complete the assessment before generating results.");
 return questions.flatMap<Finding>(q=>{
  const answer=a.answers[q.id];
  if(answer.value!=="Partly" && answer.value!=="No" && answer.value!=="Unknown") return [];
  const explanation=findingExplanation(q,answer.value);
  return [{id:q.id+":"+answer.value,question:q,answer:{...answer,value:answer.value},kind:kinds[answer.value],explanation}];
 });
}
export type FollowUp={action:string;party:string};
export function reconcile(findings:Finding[],previous:Record<string,FollowUp>):Record<string,FollowUp> {
 return Object.fromEntries(findings.map(f=>[f.id,previous[f.id]??{action:suggestedAction(f.question, f.answer.value),party:DEFAULT_RESPONSIBLE_PARTY}]));
}

import {questions, choices, type Choice, type Question} from "./config/questionnaire";
import {kinds, findingExplanation, suggestedAction, DEFAULT_RESPONSIBLE_PARTY, type FindingResponse} from "./config/rules";
import {projectTypes, developmentStages} from "./config/profile";
import {fieldLimits, profileLabels} from "./config/validation";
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
 function text(key:string,value:unknown,label:string,limit:number,required=false) {
  if(typeof value!=="string") errors[key]=`Enter text for ${label.toLowerCase()}.`;
  else if(value.length>limit) errors[key]=`${label} must be ${limit.toLocaleString("en-US")} characters or fewer (currently ${value.length.toLocaleString("en-US")}). Shorten the text to continue; your entry has been retained.`;
  else if(required && !value.trim()) errors[key]=`Enter ${label.toLowerCase()}.`;
 }
 if (step===undefined || step===0) {
  text("reference",a.profile.reference,profileLabels.reference,fieldLimits.reference,true);
  text("location",a.profile.location,profileLabels.location,fieldLimits.location,true);
  text("obstacle",a.profile.obstacle,profileLabels.obstacle,fieldLimits.obstacle);
  if(!(projectTypes as readonly unknown[]).includes(a.profile.type)) errors.type="Select a project type from the listed options.";
  if(!(developmentStages as readonly unknown[]).includes(a.profile.stage)) errors.stage="Select a development stage from the listed options.";
  // Retained hidden conditional text is not active evidence and must not block a different selection.
  if(a.profile.type==="Other") text("other",a.profile.other,profileLabels.other,fieldLimits.other,true);
 }
 for (const q of questions.filter(q=>step===undefined || q.section===step-1)) {
  const answer=a.answers[q.id];
  if(!answer || answer.value==="") errors[q.id]="Choose an answer. Select Unknown if information is unavailable.";
  else if(!(choices as readonly unknown[]).includes(answer.value)) errors[q.id]="Choose Yes, Partly, No, Unknown or Not applicable from the listed answers.";
  if(answer) {
   text(q.id+".note",answer.note,"Evidence note",fieldLimits.note);
   if(answer.value==="Not applicable") text(q.id+".reason",answer.reason,"Not applicable explanation",fieldLimits.reason,true);
  }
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

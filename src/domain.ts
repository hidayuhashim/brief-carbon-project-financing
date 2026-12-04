import {questions, choices, sections, responseCode, QUESTIONNAIRE_VERSION, type Choice, type Question} from "./config/questionnaire";
import {kinds, findingCategories, findingExplanation, suggestedAction, DEFAULT_RESPONSIBLE_PARTY, RULES_VERSION, ruleId, type FindingResponse, type FindingKind} from "./config/rules";
import {projectTypes, developmentStages} from "./config/profile";
import {fieldLimits, profileLabels} from "./config/validation";
import {fictionalExample} from "./data/fictionalExample";
export {sections, choices, questions, type Choice, type Question} from "./config/questionnaire";
export {kinds} from "./config/rules";
export type Answer = { value: Choice | ""; note: string; reason: string };
export type Profile = { reference: string; type: string; other: string; location: string; stage: string; obstacle: string };
export type Assessment = { profile: Profile; answers: Record<string, Answer>; fictional: boolean };
export type DeepReadonly<T> = T extends object ? {readonly [K in keyof T]: DeepReadonly<T[K]>} : T;
export type AnswerRecord = {
 question: Readonly<Question>;
 answer: Readonly<Answer & {value: Choice}>;
 ruleId: string;
 responseCode: ReturnType<typeof responseCode>;
};
export type Finding = Omit<AnswerRecord,"answer"> & {
 id: string;
 answer: Readonly<Answer & {value: FindingResponse}>;
 category: FindingKind;
 kind: typeof kinds[FindingResponse];
 explanation: string;
 suggestedAction: string;
 defaultResponsibleParty: string;
};
export type DiagnosticResult = DeepReadonly<{
 snapshot: Assessment;
 answerRecords: AnswerRecord[];
 findings: Finding[];
 sections: string[];
 generatedAt: string;
 questionnaireVersion: string;
 rulesVersion: string;
}>;
export function blank(): Assessment {
 return {profile:{reference:"",type:"",other:"",location:"",stage:"",obstacle:""},answers:Object.fromEntries(questions.map(q=>[q.id,{value:"",note:"",reason:""}])),fictional:false};
}
export const example = fictionalExample;
export function validate(a: DeepReadonly<Assessment>, step?: number): Record<string,string> {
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
function answerRecords(a:DeepReadonly<Assessment>):AnswerRecord[] {
 if(Object.keys(validate(a)).length) throw new Error("Complete the assessment before generating results.");
 return questions.map(q=>{
  const answer=a.answers[q.id];
  // Full validation above rejects blanks and unsupported runtime values.
  const value=answer.value as Choice;
  return {question:{...q},answer:{...answer,value},ruleId:ruleId(q.id,value),responseCode:responseCode(value)};
 });
}
function findingsFromRecords(records:readonly AnswerRecord[]):Finding[] {
 return records.flatMap<Finding>(record=>{
  const value=record.answer.value;
  if(value!=="Partly" && value!=="No" && value!=="Unknown") return [];
  const category=findingCategories[value];
  return [{...record,id:`${record.question.id}:${category}`,answer:{...record.answer,value},category,
   kind:kinds[value],explanation:findingExplanation(record.question,value),
   suggestedAction:suggestedAction(record.question,value),defaultResponsibleParty:DEFAULT_RESPONSIBLE_PARTY}];
 });
}
export function evaluate(a:DeepReadonly<Assessment>):Finding[] {
 return findingsFromRecords(answerRecords(a));
}
function deepFreeze<T extends object>(value:T):DeepReadonly<T> {
 for(const child of Object.values(value)) if(child!==null && typeof child==="object") deepFreeze(child);
 return Object.freeze(value) as DeepReadonly<T>;
}
// Prepare the whole result before returning; callers publish only a successful result.
// Time is supplied by the caller, keeping generation deterministic in tests.
export function createDiagnosticResult(a:Assessment,generatedAt:string):DiagnosticResult {
 if(!Number.isFinite(Date.parse(generatedAt))) throw new Error("A valid generation date is required.");
 const snapshot=structuredClone(a);
 const records=answerRecords(snapshot);
 const findings=findingsFromRecords(records);
 return deepFreeze({snapshot,answerRecords:records,findings,sections:[...sections],
  generatedAt:new Date(generatedAt).toISOString(),questionnaireVersion:QUESTIONNAIRE_VERSION,rulesVersion:RULES_VERSION});
}
// Match the actual recorded content, not whether an input event has occurred.
export function assessmentMatchesSnapshot(current:DeepReadonly<Assessment>,snapshot:DeepReadonly<Assessment>):boolean {
 return current.fictional===snapshot.fictional
  && (Object.keys(profileLabels) as (keyof Profile)[]).every(key=>current.profile[key]===snapshot.profile[key])
  && questions.every(q=>{
   const a=current.answers[q.id],b=snapshot.answers[q.id];
   return !!a && !!b && a.value===b.value && a.note===b.note && a.reason===b.reason;
  });
}
export type FollowUp={action:string;party:string;needsReview:boolean};
export function validateFollowUps(followUps:Readonly<Record<string,FollowUp>>):Record<string,string> {
 const errors:Record<string,string>={};
 for(const [id,entry] of Object.entries(followUps)) for(const field of ["action","party"] as const){
  const value=entry[field],limit=fieldLimits[field];
  const label=field==="action"?"Proposed next action":"Proposed responsible party";
  if(typeof value!=="string") errors[`${id}.${field}`]=`Enter text for ${label.toLowerCase()}.`;
  else if(value.length>limit) errors[`${id}.${field}`]=`${label} must be ${limit.toLocaleString("en-US")} characters or fewer (currently ${value.length.toLocaleString("en-US")}). Shorten the text; your entry has been retained.`;
 }
 return errors;
}
export function acknowledgeFollowUp(id:string,followUps:Record<string,FollowUp>):Record<string,FollowUp> {
 if(!followUps[id] || Object.keys(validateFollowUps(followUps)).length) return followUps;
 return {...followUps,[id]:{...followUps[id],needsReview:false}};
}
export function reconcile(
 findings:readonly Finding[],previous:Readonly<Record<string,FollowUp>>,
 previousSnapshot:DeepReadonly<Assessment>|undefined,nextSnapshot:DeepReadonly<Assessment>
):Record<string,FollowUp> {
 const profileChanged=!previousSnapshot || (Object.keys(profileLabels) as (keyof Profile)[]).some(key=>previousSnapshot.profile[key]!==nextSnapshot.profile[key]);
 const globalChanged=profileChanged || previousSnapshot?.fictional!==nextSnapshot.fictional;
 return Object.fromEntries(findings.map(f=>{
  const old=previous[f.id];
  if(!old)return [f.id,{action:f.suggestedAction,party:f.defaultResponsibleParty,needsReview:false}];
  const before=previousSnapshot?.answers[f.question.id],after=nextSnapshot.answers[f.question.id];
  const evidenceChanged=!before || !after || before.note!==after.note || before.reason!==after.reason;
  return [f.id,{...old,needsReview:old.needsReview||globalChanged||evidenceChanged}];
 }));
}

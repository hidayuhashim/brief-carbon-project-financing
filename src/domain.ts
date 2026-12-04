export const sections = ["Project readiness", "Revenue certainty", "Risk allocation", "Financing structure"] as const;
export const choices = ["Yes", "Partly", "No", "Unknown", "Not applicable"] as const;
export type Choice = typeof choices[number];
export type Answer = { value: Choice | ""; note: string; reason: string };
export type Profile = { reference: string; type: string; other: string; location: string; stage: string; obstacle: string };
export type Assessment = { profile: Profile; answers: Record<string, Answer>; fictional: boolean };
export type Question = { id: string; section: number; prompt: string; help: string; action: string };
export const questions: Question[] = [
 {id:"cost",section:0,prompt:"Are development costs estimated and documented?",help:"Consider preparation, implementation, monitoring and verification costs.",action:"Clarify the cost estimate, its assumptions and any omitted items with the developer."},
 {id:"rights",section:0,prompt:"Are relevant project rights and approvals documented?",help:"Consider which rights and approvals apply at this stage. Record uncertainties without inferring a legal conclusion.",action:"Identify the applicable rights and approvals and clarify their documented status."},
 {id:"method",section:0,prompt:"Is the proposed carbon methodology and verification pathway documented?",help:"Record the proposed approach and its status; this is not confirmation of eligibility.",action:"Clarify the proposed methodology and verification pathway with the relevant technical parties."},
 {id:"issuance",section:1,prompt:"Is the expected timing of first credit issuance documented?",help:"Consider preparation and verification timelines and the assumptions behind them.",action:"Clarify the expected issuance timeline and the reasons it could change."},
 {id:"revenue",section:1,prompt:"Are carbon revenue assumptions documented?",help:"Consider price, volume and timing assumptions and available supporting evidence.",action:"Document the revenue assumptions and discuss their uncertainties with the relevant parties."},
 {id:"buyers",section:1,prompt:"Is the proposed approach to selling credits documented?",help:"Buyer interest, spot sales and offtake contracts are different approaches. A particular contract is not required for every project.",action:"Clarify the proposed sales approach and any available evidence of buyer interest."},
 {id:"risks",section:2,prompt:"Are material delivery, issuance and revenue risks identified?",help:"Record the risks reported for this project and development stage.",action:"Discuss the material risks and their potential financing implications with the relevant parties."},
 {id:"allocation",section:2,prompt:"Is responsibility for managing the identified risks documented?",help:"Identify proposed responsibilities and any unresolved allocation.",action:"Clarify who is proposed to manage or bear each material risk."},
 {id:"funding",section:3,prompt:"Is the amount and timing of funding required documented?",help:"Include funding needed before the first expected revenue.",action:"Clarify the amount and timing of funding needs, including pre-issuance costs."},
 {id:"sources",section:3,prompt:"Are proposed funding sources identified?",help:"A proposed source is not a funding commitment or confirmation of eligibility.",action:"Discuss possible funding sources and the conditions that remain unresolved."},
 {id:"returns",section:3,prompt:"Are repayment or investor-return assumptions documented where relevant?",help:"Consider the proposed financing instrument; use Not applicable with a reason when appropriate.",action:"Clarify the repayment or investor-return assumptions for the proposed financing approach."}
];
export const kinds = {Partly:"Incomplete element",No:"Potential gap — requires validation",Unknown:"Missing information"} as const;
export type Finding = { id: string; question: Question; answer: Answer; kind: string; explanation: string };
export function blank(): Assessment {
 return {profile:{reference:"",type:"",other:"",location:"",stage:"",obstacle:""},answers:Object.fromEntries(questions.map(q=>[q.id,{value:"",note:"",reason:""}])),fictional:false};
}
export function example(): Assessment {
 const a=blank(); a.fictional=true;
 a.profile={reference:"DEMO-001",type:"Mangrove restoration",other:"",location:"Fictional location",stage:"Feasibility",obstacle:"Funding needed before first credit issuance."};
 for (const q of questions) a.answers[q.id]={value:"Yes",note:"Fictional demonstration evidence; not a real project finding.",reason:""};
 a.answers.cost={value:"Partly",note:"Initial estimate available; verification costs require confirmation. Fictional evidence.",reason:""};
 a.answers.issuance={value:"Unknown",note:"No issuance timeline recorded in this fictional example.",reason:""};
 a.answers.sources={value:"No",note:"No proposed funding source identified in this fictional example.",reason:""};
 return a;
}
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
 return questions.flatMap(q=>{
  const answer=a.answers[q.id];
  if(answer.value!=="Partly" && answer.value!=="No" && answer.value!=="Unknown") return [];
  const explanation=answer.value==="Unknown" ? "Information is missing. This does not establish that a financing barrier exists."
   : answer.value==="Partly" ? "An incomplete element is reported. Clarify what remains unresolved and whether it affects financing."
   : "A potential gap is reported. Validate whether it delays financing and investigate the cause.";
  return [{id:q.id+":"+answer.value,question:q,answer:{...answer},kind:kinds[answer.value],explanation}];
 });
}
export type FollowUp={action:string;party:string};
export function reconcile(findings:Finding[],previous:Record<string,FollowUp>):Record<string,FollowUp> {
 return Object.fromEntries(findings.map(f=>[f.id,previous[f.id]??{action:f.question.action,party:"To be discussed"}]));
}

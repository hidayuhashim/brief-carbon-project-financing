import React, {useEffect, useRef, useState} from "react";
import {blank, example, sections, questions, choices, validate, createDiagnosticResult, reconcile, validateFollowUps, acknowledgeFollowUp, assessmentMatchesSnapshot, type Assessment, type Finding, type FollowUp, type Profile, type DiagnosticResult, type AnswerRecord, type DeepReadonly} from "./domain";
import "./styles.css";
import {assessorInstructions, responses} from "./config/questionnaire";
import {projectTypes, developmentStages} from "./config/profile";
import {fieldLimits, profileLabels} from "./config/validation";
const steps=["Profile","Readiness","Revenue","Risk","Financing","Review"];
export default function App(){
 const [a,setA]=useState<Assessment>(blank);
 const [view,setView]=useState<"start"|"form"|"results">("start");
 const [step,setStep]=useState(0);
 const [errors,setErrors]=useState<Record<string,string>>({});
 const [result,setResult]=useState<DiagnosticResult|null>(null);
 const [follow,setFollow]=useState<Record<string,FollowUp>>({});
 const [sessionStarted,setSessionStarted]=useState(false);
 const [generationFailed,setGenerationFailed]=useState(false);
 const stale=!!result&&!assessmentMatchesSnapshot(a,result.snapshot);
 const followErrors=validateFollowUps(follow);
 const invalidFollow=Object.keys(followErrors).length>0;
 const printStatus=view!=="results"||!result||stale?"unavailable":invalidFollow?"invalid-follow-up":"ready";
 const heading=useRef<HTMLHeadingElement>(null);
 const errorBox=useRef<HTMLDivElement>(null);
 const generationErrorBox=useRef<HTMLDivElement>(null);
 useEffect(()=>{heading.current?.focus(); window.scrollTo({top:0});},[view,step]);
 useEffect(()=>{if(Object.keys(errors).length)errorBox.current?.focus();},[errors]);
 useEffect(()=>{if(generationFailed&&view!=="start")generationErrorBox.current?.focus();},[generationFailed,view]);
 function change(next:Assessment){setA(next);setGenerationFailed(false);setErrors({});}
 function profile(key:keyof Profile,value:string){change({...a,profile:{...a.profile,[key]:value}});}
 function answer(id:string,key:"value"|"note"|"reason",value:string){change({...a,answers:{...a.answers,[id]:{...a.answers[id],[key]:value}}});}
 function begin(demo:boolean){
  if((sessionStarted||result!==null||Object.keys(follow).length>0)&&!window.confirm("Replace this assessment? Your current entries and proposed actions will be cleared."))return;
  setA(demo?example():blank());setResult(null);setFollow({});setSessionStarted(true);setGenerationFailed(false);setErrors({});setStep(0);setView("form");
 }
 function clear(){
  if(!window.confirm("Clear this assessment and all proposed actions? This cannot be undone."))return;
  setA(blank());setResult(null);setFollow({});setSessionStarted(false);setGenerationFailed(false);setErrors({});setStep(0);setView("start");
 }
 function next(){
  const e=validate(a,step);setErrors(e);if(!Object.keys(e).length)setStep(step+1);
 }
 function generate(){
  setGenerationFailed(false);
  try{
   const e=validate(a);setErrors(e);
   if(Object.keys(e).length)return;
   const nextResult=createDiagnosticResult(a,new Date().toISOString());
   const nextFollow=reconcile(nextResult.findings,follow,result?.snapshot,nextResult.snapshot);
   // Publish only after every preparation step has completed successfully.
   setFollow(nextFollow);setResult(nextResult);setView("results");
  }catch{
   // Never render or log exception details: they may contain case evidence.
   setErrors({});setGenerationFailed(true);
  }
 }
 function errorLabel(key:string){
  const [questionId,part]=key.split(".");
  const q=questions.find(q=>q.id===questionId);
  return q ? q.prompt+(part==="note"?" — Evidence note":part==="reason"?" — Not applicable explanation":"") : profileLabels[key as keyof typeof profileLabels]??key;
 }
 function field(key:keyof Profile,label:string,options?:readonly string[]){
  const id="profile-"+key;
  const limit=key==="reference"||key==="other"||key==="location" ? fieldLimits[key] : undefined;
  const described=[limit?id+"-limit":"",errors[key]?id+"-error":""].filter(Boolean).join(" ")||undefined;
  return <div className="field"><label htmlFor={id}>{label}</label>{options?
   <select id={id} value={a.profile[key]} onChange={e=>profile(key,e.target.value)} aria-invalid={!!errors[key]} aria-describedby={described}><option value="">Select an option</option>{options.map(o=><option key={o}>{o}</option>)}</select>
   :<input id={id} value={a.profile[key]} onChange={e=>profile(key,e.target.value)} aria-invalid={!!errors[key]} aria-describedby={described}/>}
   {limit&&<small id={id+"-limit"}>{a.profile[key].length.toLocaleString("en-US")} / {limit.toLocaleString("en-US")} characters</small>}
   {errors[key]&&<small id={id+"-error"} className="error">{errors[key]}</small>}</div>;
 }
 function record(data:DeepReadonly<Assessment>,records?:readonly AnswerRecord[]){
  const entries=records??questions.map(q=>({question:q,answer:data.answers[q.id],ruleId:undefined}));
  return <div className="answer-record">{entries.map(({question:q,answer,ruleId:appliedRule})=><section key={q.id}><h4>{q.prompt}</h4><p><strong>{answer.value}</strong>{records&&answer.value==="Yes"&&" — Self-reported; not independently verified."}</p><p>{answer.note||"No supporting evidence recorded."}</p>{answer.value==="Not applicable"&&<p>Applicability explanation: {answer.reason}</p>}{appliedRule&&<small>Question: {q.id} · Rule: {appliedRule}</small>}{view==="form"&&<button className="link" onClick={()=>{setErrors({});setStep(q.section+1);}}>Edit answer</button>}</section>)}</div>;
 }
 function finding(f:Finding){
  const entry=follow[f.id]??{action:f.suggestedAction,party:f.defaultResponsibleParty,needsReview:false};
  return <article key={f.id} className={"finding "+(f.answer.value==="Unknown"?"info":"amber")}>
   <div className="eyebrow">{f.kind}</div><h4>{f.question.prompt}</h4><p>{f.explanation}</p>
   <p><strong>Recorded answer:</strong> {f.answer.value}</p><p><strong>Evidence:</strong> {f.answer.note||"No supporting evidence recorded."}</p>
   <small>Question: {f.question.id} · Rule: {f.ruleId}</small>
   <p id={f.id+"-review-status"} className="follow-up-review-status" role="status" tabIndex={-1}><strong>Review status:</strong> {entry.needsReview?"Review after evidence change":"No outstanding evidence-change review"}</p>
   {entry.needsReview&&<button className="no-print" disabled={invalidFollow} onClick={()=>{setFollow(current=>acknowledgeFollowUp(f.id,current));document.getElementById(f.id+"-review-status")?.focus();}}>Reviewed against current evidence</button>}
   <div className="field no-print"><label htmlFor={f.id+"-action"}>Proposed next action — for review</label><textarea id={f.id+"-action"} aria-invalid={!!followErrors[f.id+".action"]} aria-describedby={f.id+"-action-limit"+(followErrors[f.id+".action"]?" "+f.id+"-action-error":"")} value={entry.action} onChange={e=>setFollow({...follow,[f.id]:{...entry,action:e.target.value}})}/><small id={f.id+"-action-limit"}>{entry.action.length.toLocaleString("en-US")} / {fieldLimits.action.toLocaleString("en-US")} characters</small>{followErrors[f.id+".action"]&&<small className="error" id={f.id+"-action-error"}>{followErrors[f.id+".action"]}</small>}</div>
   <div className="field no-print"><label htmlFor={f.id+"-party"}>Proposed responsible party</label><input id={f.id+"-party"} aria-invalid={!!followErrors[f.id+".party"]} aria-describedby={f.id+"-party-limit"+(followErrors[f.id+".party"]?" "+f.id+"-party-error":"")} value={entry.party} onChange={e=>setFollow({...follow,[f.id]:{...entry,party:e.target.value}})}/><small id={f.id+"-party-limit"}>{entry.party.length.toLocaleString("en-US")} / {fieldLimits.party.toLocaleString("en-US")} characters</small>{followErrors[f.id+".party"]&&<small className="error" id={f.id+"-party-error"}>{followErrors[f.id+".party"]}</small>}</div>
   <div className="print-only"><p><strong>Proposed next action:</strong> {entry.action}</p><p><strong>Proposed responsible party:</strong> {entry.party}</p></div>
  </article>;
 }
 return <><header className={printStatus!=="ready"?"no-print":undefined}><div className="brand-mark" aria-hidden="true">C</div><div><strong>Carbon Financing Diagnostic</strong><span>Draft · For stakeholder validation</span></div><span className="prototype no-print">MVP PROTOTYPE</span></header>
 <main data-diagnostic-status={!result?"incomplete":stale?"stale":"current"} data-follow-up-validity={invalidFollow?"invalid":"valid"}>
  {printStatus!=="ready"&&<p className={"print-only print-notice"+(printStatus==="invalid-follow-up"?" invalid-follow-up-print-notice":"")}>{printStatus==="invalid-follow-up"?"No current printable diagnostic summary. Correct the proposed action or responsible party fields before printing.":"No current diagnostic summary"}</p>}
  <div className={"assessment-content"+(printStatus!=="ready"?" no-print":"")}>
  <div className="notice no-print"><strong>Session only.</strong> Your entries clear when this page is refreshed or closed. Use anonymised information.</div>
  {generationFailed&&view!=="start"&&<div className="error-summary no-print" role="alert" ref={generationErrorBox} tabIndex={-1}>
   <strong>We couldn’t generate a new summary.</strong>
   <p>Your draft entries and proposed actions have been retained. {result?(stale?"The previous summary is out of date because your inputs have changed.":"The previous summary still matches your recorded inputs."):"No summary has been generated."}</p>
   <div className="actions"><button onClick={generate}>Retry generation</button><button onClick={()=>{setGenerationFailed(false);setErrors({});setStep(0);setView("form");}}>Edit assessment</button>{result&&view!=="results"&&<button onClick={()=>setView("results")}>View previous summary</button>}</div>
  </div>}
  {view==="start"?<div className="welcome"><span className="pill">A practical tool for policy research</span><h1 ref={heading} tabIndex={-1}>Understand where carbon project financing stalls.</h1><p className="lead">Bring project evidence together, identify what needs clarification, and prepare a structured discussion with stakeholders.</p><div className="dimension-grid">{sections.map((s,i)=><div key={s}><span>0{i+1}</span><h3>{s}</h3></div>)}</div><div className="actions">{sessionStarted&&<button onClick={()=>setView("form")}>Resume assessment</button>}<button className="primary" onClick={()=>begin(false)}>Start an assessment →</button><button onClick={()=>begin(true)}>Explore fictional example</button></div><p className="muted">Draft questions and rules for testing. This tool does not certify bankability or determine financing eligibility.</p></div>:<>
   {view==="form"&&<nav className="progress no-print" aria-label="Assessment progress">{steps.map((s,i)=><span key={s} className={i===step?"active":i<step?"past":""} aria-current={i===step?"step":undefined}><b>{i<step?"✓":i+1}</b>{s}</span>)}</nav>}
   <div className="title-row"><div><div className="eyebrow">{view==="results"?"Assessment output":step===0?"Start with the context":step===5?"Check before generating":"Dimension "+step+" of 4"}</div><h1 ref={heading} tabIndex={-1}>{view==="results"?"Diagnostic summary":step===0?"Project profile":step===5?"Review your answers":sections[step-1]}</h1></div>{(view==="results"?result?.snapshot.fictional:a.fictional)&&<span className="pill">Fictional example</span>}</div>
   {Object.keys(errors).length>0&&<div role="alert" ref={errorBox} tabIndex={-1} className="error-summary"><strong>Please review the following:</strong><ul>{Object.entries(errors).map(([key,msg])=><li key={key}>{errorLabel(key)}: {msg}</li>)}</ul></div>}
   {view==="form"&&<>
    {step===0?<section className="card"><p className="muted">Use an anonymised case reference. Required fields are labelled below.</p><div className="form-grid">
     {field("reference","Case reference (required)")}{field("type","Project type (required)",projectTypes)}
     {a.profile.type==="Other"&&field("other","Describe project type (required)")}
     {field("location","State or location (required)")}{field("stage","Development stage (required)",developmentStages)}
    </div><div className="field"><label htmlFor="obstacle">Reported financing obstacle (optional)</label><small id="obstacle-limit">{a.profile.obstacle.length.toLocaleString("en-US")} / {fieldLimits.obstacle.toLocaleString("en-US")} characters</small><textarea id="obstacle" aria-invalid={!!errors.obstacle} aria-describedby={"obstacle-limit"+(errors.obstacle?" obstacle-error":"")} placeholder="Briefly describe where progress has stalled, if known." value={a.profile.obstacle} onChange={e=>profile("obstacle",e.target.value)}/>{errors.obstacle&&<small id="obstacle-error" className="error">{errors.obstacle}</small>}</div></section>
    :step===5?<section className="card"><h2>{a.profile.reference}</h2><p>{a.profile.type==="Other"?a.profile.other:a.profile.type} · {a.profile.location} · {a.profile.stage}</p><p>{a.profile.obstacle||"No financing obstacle recorded."}</p><button className="link" onClick={()=>setStep(0)}>Edit project profile</button>{record(a)}</section>
    :<><details className="card"><summary>How to answer these questions</summary>{assessorInstructions.map(instruction=><p key={instruction}>{instruction}</p>)}<dl>{responses.map(response=><React.Fragment key={response.code}><dt><strong>{response.label}</strong></dt><dd>{response.meaning}</dd></React.Fragment>)}</dl></details>{questions.filter(q=>q.section===step-1).map((q,i)=><fieldset className="card question" key={q.id} aria-describedby={q.id+"-help"+(errors[q.id]?" "+q.id+"-error":"")}><legend><span className="question-number">Question {i+1}</span><span>{q.prompt}</span></legend><p className="muted" id={q.id+"-help"}>{q.interpretation}</p><div className="choices">{choices.map(c=><label key={c} className={a.answers[q.id].value===c?"selected":""}><input type="radio" name={q.id} checked={a.answers[q.id].value===c} onChange={()=>answer(q.id,"value",c)}/>{c}</label>)}</div>
     {errors[q.id]&&<p className="error" id={q.id+"-error"}>{errors[q.id]}</p>}
     {a.answers[q.id].value==="Not applicable"&&<div className="field"><label htmlFor={q.id+"-reason"}>Why does this question not apply? (required)</label><textarea id={q.id+"-reason"} aria-invalid={!!errors[q.id+".reason"]} aria-describedby={q.id+"-reason-limit"+(errors[q.id+".reason"]?" "+q.id+"-reason-error":"")} value={a.answers[q.id].reason} onChange={e=>answer(q.id,"reason",e.target.value)}/><small id={q.id+"-reason-limit"}>{a.answers[q.id].reason.length.toLocaleString("en-US")} / {fieldLimits.reason.toLocaleString("en-US")} characters</small>{errors[q.id+".reason"]&&<small id={q.id+"-reason-error"} className="error">{errors[q.id+".reason"]}</small>}</div>}
     <div className="field"><label htmlFor={q.id+"-note"}>Evidence note (optional)</label><small id={q.id+"-note-help"}>{q.evidencePrompt}</small><textarea id={q.id+"-note"} aria-invalid={!!errors[q.id+".note"]} aria-describedby={q.id+"-note-help "+q.id+"-note-limit"+(errors[q.id+".note"]?" "+q.id+"-note-error":"")} value={a.answers[q.id].note} onChange={e=>answer(q.id,"note",e.target.value)}/><small id={q.id+"-note-limit"}>{a.answers[q.id].note.length.toLocaleString("en-US")} / {fieldLimits.note.toLocaleString("en-US")} characters</small>{errors[q.id+".note"]&&<small id={q.id+"-note-error"} className="error">{errors[q.id+".note"]}</small>}</div>
    </fieldset>)}</>}
    <div className="bottom-bar no-print"><button onClick={()=>{setErrors({});if(step===0)setView("start");else setStep(step-1);}}>← Back</button>{step<5?<button className="primary" onClick={next}>Continue →</button>:<button className="primary" onClick={generate}>Generate diagnostic summary →</button>}</div>
    {stale&&result&&<p className="muted no-print">Your inputs have changed. Regenerate the summary before printing.</p>}
   </>}
   {view==="results"&&result&&<>
    {stale&&<div className="notice">Previous summary — out of date. Your inputs have changed. Retry generation or edit the assessment before printing.</div>}
    {invalidFollow&&<div className="notice no-print" role="alert">Correct the proposed action or responsible party fields below before acknowledging changes or printing. Your entries have been retained.</div>}
    <section className="card"><h2>{result.snapshot.profile.reference}</h2><p>{result.snapshot.profile.type==="Other"?result.snapshot.profile.other:result.snapshot.profile.type} · {result.snapshot.profile.location} · {result.snapshot.profile.stage}</p><p>{result.snapshot.profile.obstacle||"No financing obstacle recorded."}</p><small>Generated <time dateTime={result.generatedAt}>{new Date(result.generatedAt).toLocaleString()}</time> · Questionnaire {result.questionnaireVersion} · Rules {result.rulesVersion}</small></section>
    <div className="notice">This diagnostic organises reported financing gaps for discussion. Findings require stakeholder validation. Answers remain self-reported. A reported gap does not establish a cause or a need for government support.</div>
    <h2>Potential gaps and incomplete elements</h2>
    {result.findings.every(f=>f.category==="missing-information")&&<p className="card">No potential gaps or incomplete elements were identified from the recorded answers. This does not establish investment readiness. Review missing information below.</p>}
    {result.sections.map((s,i)=>{const fs=result.findings.filter(f=>f.question.section===i&&f.category!=="missing-information");return fs.length?<section key={s}><h3>{s}</h3>{fs.map(finding)}</section>:null;})}
    <h2>Missing information</h2>{result.findings.some(f=>f.category==="missing-information")?result.findings.filter(f=>f.category==="missing-information").map(finding):<p className="card">No Unknown answers were recorded. Answers remain self-reported.</p>}
    <section className="card"><h2>Complete answer record</h2>{record(result.snapshot,result.answerRecords)}</section>
    <div className="bottom-bar no-print"><button onClick={()=>{setErrors({});setStep(5);setView("form");}}>← Edit answers</button><button className="primary" disabled={printStatus!=="ready"} onClick={()=>{if(printStatus==="ready")window.print();}}>Print / Save PDF</button></div>
   </>}
   <div className="utility no-print"><button className="link" onClick={()=>begin(true)}>Load fictional example</button><button className="link danger" onClick={clear}>Clear assessment</button></div>
  </>}
  <footer>Prototype for capstone research · Draft questions and suggested actions<br/>Enabling Carbon Project Financing to Support Malaysia’s Carbon Market Development.</footer>
  </div>
 </main></>;
}

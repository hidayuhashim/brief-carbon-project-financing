import {describe, expect, it, vi} from "vitest";
import {blank, createDiagnosticResult, example, questions, reconcile, type DiagnosticResult} from "./domain";
import * as ruleConfig from "./config/rules";
import {QUESTIONNAIRE_VERSION} from "./config/questionnaire";
const generatedAt="2026-12-04T04:30:00.000Z";

describe("traceable generated results",()=>{
 it("captures exact mixed-case evidence, distinct finding identities and response-specific rule references",()=>{
  const a=example(), result=createDiagnosticResult(a,generatedAt);
  expect(result.questionnaireVersion).toBe(QUESTIONNAIRE_VERSION);
  expect(result.rulesVersion).toBe(ruleConfig.RULES_VERSION);
  expect(result.generatedAt).toBe(generatedAt);
  expect(result.answerRecords).toHaveLength(14);
  expect(result.findings.map(f=>[f.id,f.category,f.ruleId])).toEqual([
   ["PR-01:incomplete-element","incomplete-element","pilot-draft-2/PR-01/partly"],
   ["RC-01:missing-information","missing-information","pilot-draft-2/RC-01/unknown"],
   ["FS-03:potential-gap","potential-gap","pilot-draft-2/FS-03/no"],
  ]);
  for(const finding of result.findings){
   const recorded=result.answerRecords.find(r=>r.question.id===finding.question.id)!;
   expect(finding.question).toEqual(recorded.question);
   expect(finding.answer).toEqual(a.answers[finding.question.id]);
   expect(finding.ruleId).toBe(recorded.ruleId);
   expect(finding.defaultResponsibleParty).toBe("To be discussed");
  }
  const no=result.findings.find(f=>f.category==="potential-gap")!;
  expect(no.explanation).toBe(`A potential gap is reported for: ${no.question.prompt}. Validate the reported absence, whether it delays financing, and the underlying cause.`);
  expect(no.suggestedAction).toBe(`First validate the reported absence and whether it affects financing. Then, if relevant: ${no.question.action}`);
 });
 it("keeps nested draft edits and configuration edits out of an existing result",()=>{
  const draft=example(), result=createDiagnosticResult(draft,generatedAt);
  const before=JSON.stringify(result);
  draft.profile.reference="CHANGED";draft.profile.obstacle="New report";draft.fictional=false;
  draft.answers["PR-01"].value="Yes";draft.answers["PR-01"].note="New note";
  draft.answers["PR-02"].reason="New reason";
  const prompt=questions[0].prompt,action=questions[0].action;
  try{
   questions[0].prompt="Future configuration";questions[0].action="Future action";
   expect(JSON.stringify(result)).toBe(before);
   expect(result.answerRecords[0].question).not.toBe(questions[0]);
  }finally{questions[0].prompt=prompt;questions[0].action=action;}
  expect(Object.isFrozen(result)).toBe(true);
  expect(Reflect.set(result.snapshot.profile,"reference","Attempted mutation")).toBe(false);
  expect(Reflect.set(result.snapshot.answers["PR-01"],"note","Attempted mutation")).toBe(false);
  expect(Reflect.set(result.answerRecords[0].question,"prompt","Attempted mutation")).toBe(false);
  expect(Reflect.set(result.findings[0],"explanation","Attempted mutation")).toBe(false);
  expect(JSON.stringify(result)).toBe(before);
 });
 it("records every Yes and its optional evidence without suggesting investment readiness",()=>{
  const a=example();for(const q of questions)a.answers[q.id].value="Yes";
  a.answers["PR-01"].note="";
  const result=createDiagnosticResult(a,generatedAt);
  expect(result.findings).toEqual([]);
  expect(result.answerRecords).toHaveLength(14);
  for(const record of result.answerRecords){
   expect(record.answer).toEqual(a.answers[record.question.id]);
   expect(record.responseCode).toBe("yes");
   expect(record.ruleId).toBe(`pilot-draft-2/${record.question.id}/yes`);
  }
 });
 it("keeps all Unknown responses as missing information with request-information actions",()=>{
  const a=example();for(const q of questions)a.answers[q.id].value="Unknown";
  const result=createDiagnosticResult(a,generatedAt);
  expect(result.findings).toHaveLength(14);
  for(const f of result.findings){
   expect(f.category).toBe("missing-information");
   expect(f.explanation).toContain("does not establish that a financing barrier exists");
   expect(f.suggestedAction).toMatch(/^Request information before concluding there is a gap:/);
  }
 });
 it("preserves Not applicable reasons in the full record without creating findings",()=>{
  const a=example();for(const q of questions)a.answers[q.id]={value:"Not applicable",note:"Fictional source",reason:`Fictional reason for ${q.id}`};
  const result=createDiagnosticResult(a,generatedAt);
  expect(result.findings).toEqual([]);
  for(const r of result.answerRecords){
   expect(r.answer.reason).toBe(`Fictional reason for ${r.question.id}`);
   expect(r.responseCode).toBe("not-applicable");
   expect(r.ruleId).toBe(`pilot-draft-2/${r.question.id}/not-applicable`);
  }
 });
 it("refuses blank or late-invalid answers before a result can be published",()=>{
  expect(()=>createDiagnosticResult(blank(),generatedAt)).toThrow();
  const a=example();a.answers["FS-04"].value="";
  let published:DiagnosticResult|undefined;
  expect(()=>{published=createDiagnosticResult(a,generatedAt);}).toThrow();
  expect(published).toBeUndefined();
  a.answers["FS-04"].value="Not applicable";
  expect(()=>createDiagnosticResult(a,generatedAt)).toThrow();
 });
 it("does not return partial findings when preparation fails after earlier rules succeeded",()=>{
  const original=ruleConfig.findingExplanation;
  const failing=vi.spyOn(ruleConfig,"findingExplanation").mockImplementation((question,response)=>{
   if(question.id==="FS-03")throw new Error("Injected late rule failure");
   return original(question,response);
  });
  try{
   let published:DiagnosticResult|undefined;
   expect(()=>{published=createDiagnosticResult(example(),generatedAt);}).toThrow("Injected late rule failure");
   expect(failing).toHaveBeenCalledTimes(3);expect(published).toBeUndefined();
  }finally{failing.mockRestore();}
 });
 it("keeps editable follow-ups separate from captured defaults and creates a fresh result on regeneration",()=>{
  const a=example(),first=createDiagnosticResult(a,generatedAt),actions=reconcile(first.findings,{},undefined,first.snapshot);
  const finding=first.findings[0];actions[finding.id].action="Officer proposal";
  expect(first.findings[0].suggestedAction).not.toBe("Officer proposal");
  a.answers["PR-01"].value="No";
  const second=createDiagnosticResult(a,"2026-12-04T05:00:00.000Z");
  expect(first.snapshot.answers["PR-01"].value).toBe("Partly");
  expect(first.generatedAt).toBe(generatedAt);
  expect(second.snapshot.answers["PR-01"].value).toBe("No");
  expect(second.findings[0].id).toBe("PR-01:potential-gap");
  expect(reconcile(second.findings,actions,first.snapshot,second.snapshot)[second.findings[0].id].action).toMatch(/^First validate/);
 });
});

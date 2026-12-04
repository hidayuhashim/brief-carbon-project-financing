import {describe,expect,it} from "vitest";
import {acknowledgeFollowUp,createDiagnosticResult,example,reconcile,validateFollowUps,type Assessment,type Profile} from "./domain";
const time="2026-12-04T10:00:00.000Z";
function setup(){
 const draft=example(),result=createDiagnosticResult(draft,time);
 const follow=reconcile(result.findings,{},undefined,result.snapshot);
 return {draft,result,follow};
}
const cost="PR-01:incomplete-element",revenue="RC-01:missing-information";

describe("follow-up evidence reconciliation",()=>{
 it("retains edited text for unchanged findings without mutating prior state",()=>{
  const {draft,result,follow}=setup();follow[cost]={action:"Custom action",party:"Proposed participant",needsReview:false};
  const before=structuredClone(follow),next=createDiagnosticResult(draft,time);
  const retained=reconcile(next.findings,follow,result.snapshot,next.snapshot);
  expect(retained[cost]).toEqual(before[cost]);expect(retained[cost]).not.toBe(follow[cost]);
  expect(follow).toEqual(before);
 });
 it.each(["note","reason"] as const)("flags retained action only for its own changed %s",field=>{
  const {draft,result,follow}=setup();draft.answers["PR-01"][field]="Changed fictional context";
  const next=createDiagnosticResult(draft,time),updated=reconcile(next.findings,follow,result.snapshot,next.snapshot);
  expect(updated[cost].needsReview).toBe(true);expect(updated[revenue].needsReview).toBe(false);
  expect(updated[cost].action).toBe(follow[cost].action);
 });
 it("does not flag a finding for an unrelated answer-note change",()=>{
  const {draft,result,follow}=setup();draft.answers["PR-02"].note="Unrelated rights clarification";
  const next=createDiagnosticResult(draft,time),updated=reconcile(next.findings,follow,result.snapshot,next.snapshot);
  expect(Object.values(updated).every(entry=>!entry.needsReview)).toBe(true);
 });
 const profileChanges:Record<keyof Profile,string>={reference:"UPDATED",type:"Waste / methane",other:"Changed hidden Other text",location:"New location",stage:"Development / approvals",obstacle:"Changed reported obstacle"};
 it.each(Object.entries(profileChanges) as [keyof Profile,string][])("flags all retained actions when profile %s changes",(key,value)=>{
  const {draft,result,follow}=setup();draft.profile[key]=value;
  const next=createDiagnosticResult(draft,time),updated=reconcile(next.findings,follow,result.snapshot,next.snapshot);
  expect(Object.values(updated).every(entry=>entry.needsReview)).toBe(true);
 });
 it("flags all retained actions when the fictional marker changes",()=>{
  const {draft,result,follow}=setup();draft.fictional=false;
  const next=createDiagnosticResult(draft,time),updated=reconcile(next.findings,follow,result.snapshot,next.snapshot);
  expect(Object.values(updated).every(entry=>entry.needsReview)).toBe(true);
 });
 it("keeps flags sticky through repeated generation and text edits until explicit per-action acknowledgement",()=>{
  const {draft,result,follow}=setup();draft.profile.reference="UPDATED";
  const next=createDiagnosticResult(draft,time);let updated=reconcile(next.findings,follow,result.snapshot,next.snapshot);
  updated[cost]={...updated[cost],action:"Edited after context change",party:"New proposed party"};
  updated=reconcile(next.findings,updated,next.snapshot,next.snapshot);
  expect(updated[cost].needsReview).toBe(true);
  updated=acknowledgeFollowUp(cost,updated);
  expect(updated[cost].needsReview).toBe(false);expect(updated[revenue].needsReview).toBe(true);
  updated=reconcile(next.findings,updated,next.snapshot,next.snapshot);
  expect(updated[cost].needsReview).toBe(false);
  const changed=structuredClone(next.snapshot) as Assessment;changed.answers["PR-01"].note="Further changed evidence";
  const later=createDiagnosticResult(changed,time),reflagged=reconcile(later.findings,updated,next.snapshot,later.snapshot);
  expect(reflagged[cost].needsReview).toBe(true);
 });
 it("removes resolved/reclassified actions and creates clean defaults for new findings",()=>{
  const {draft,result,follow}=setup();follow[cost]={action:"Old edited action",party:"Old party",needsReview:true};
  draft.answers["PR-01"].value="Yes";
  const resolved=createDiagnosticResult(draft,time);
  expect(reconcile(resolved.findings,follow,result.snapshot,resolved.snapshot)).not.toHaveProperty(cost);
  draft.answers["PR-01"].value="No";
  const next=createDiagnosticResult(draft,time),updated=reconcile(next.findings,follow,result.snapshot,next.snapshot);
  expect(updated).not.toHaveProperty(cost);
  expect(updated["PR-01:potential-gap"]).toEqual({action:next.findings[0].suggestedAction,party:"To be discussed",needsReview:false});
 });
 it("requires review for a retained action with no previous successful snapshot",()=>{
  const {result,follow}=setup();
  expect(reconcile(result.findings,follow,undefined,result.snapshot)[cost].needsReview).toBe(true);
 });
});

describe("editable follow-up limits and acknowledgement",()=>{
 it.each([{field:"action",limit:2000},{field:"party",limit:200}] as const)("accepts $field at $limit and rejects one extra raw code unit without truncation",({field,limit})=>{
  const {follow}=setup();follow[cost][field]="🌱".repeat(limit/2);
  expect(validateFollowUps(follow)).toEqual({});follow[cost][field]+=" ";
  const before=structuredClone(follow);
  expect(validateFollowUps(follow)[cost+"."+field]).toContain(limit.toLocaleString("en-US"));
  expect(follow).toEqual(before);
  follow[cost][field]=" ".repeat(limit+1);
  expect(validateFollowUps(follow)[cost+"."+field]).toContain(limit.toLocaleString("en-US"));
 });
 it("keeps acknowledgement blocked by any invalid action or party until all are corrected",()=>{
  const {follow}=setup();follow[cost].needsReview=true;follow[revenue].needsReview=true;
  follow[revenue].action="x".repeat(2001);follow[cost].party="p".repeat(201);
  expect(Object.keys(validateFollowUps(follow))).toHaveLength(2);
  expect(acknowledgeFollowUp(cost,follow)).toBe(follow);
  follow[cost].party="Corrected party";expect(acknowledgeFollowUp(cost,follow)).toBe(follow);
  follow[revenue].action="Corrected action";
  const acknowledged=acknowledgeFollowUp(cost,follow);
  expect(acknowledged[cost].needsReview).toBe(false);expect(acknowledged[revenue].needsReview).toBe(true);
  expect(follow[cost].needsReview).toBe(true);
 });
 it("allows intentionally empty optional proposals without inventing a required-field rule",()=>{
  const {follow}=setup();follow[cost]={action:"",party:"",needsReview:true};
  expect(validateFollowUps(follow)).toEqual({});
  expect(acknowledgeFollowUp(cost,follow)[cost].needsReview).toBe(false);
  expect(acknowledgeFollowUp("missing",follow)).toBe(follow);
 });
});

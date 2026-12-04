import {describe,expect,it} from "vitest";
import {assessmentMatchesSnapshot,createDiagnosticResult,example} from "./domain";

describe("actual-input snapshot matching",()=>{
 it("recognises equal content and an edit reverted to its original value",()=>{
  const a=example(),result=createDiagnosticResult(a,'2026-12-04T10:00:00.000Z');
  expect(assessmentMatchesSnapshot(a,result.snapshot)).toBe(true);
  a.profile.reference='changed';expect(assessmentMatchesSnapshot(a,result.snapshot)).toBe(false);
  a.profile.reference=result.snapshot.profile.reference;
  expect(assessmentMatchesSnapshot(a,result.snapshot)).toBe(true);
 });
 it("compares every profile field including retained inactive Other text and the fictional marker",()=>{
  const a=example(),result=createDiagnosticResult(a,'2026-12-04T10:00:00.000Z');
  for(const key of Object.keys(a.profile) as (keyof typeof a.profile)[]){
   const original=a.profile[key];a.profile[key]+=' changed';expect(assessmentMatchesSnapshot(a,result.snapshot)).toBe(false);a.profile[key]=original;
  }
  a.fictional=false;expect(assessmentMatchesSnapshot(a,result.snapshot)).toBe(false);
 });
 it("compares each response, evidence note and retained applicability reason, and rejects a missing answer",()=>{
  const a=example(),result=createDiagnosticResult(a,'2026-12-04T10:00:00.000Z');
  for(const key of ['note','reason'] as const){a.answers['PR-01'][key]+=' changed';expect(assessmentMatchesSnapshot(a,result.snapshot)).toBe(false);a.answers['PR-01'][key]=result.snapshot.answers['PR-01'][key];}
  a.answers['PR-01'].value='Yes';expect(assessmentMatchesSnapshot(a,result.snapshot)).toBe(false);
  delete a.answers['PR-01'];expect(assessmentMatchesSnapshot(a,result.snapshot)).toBe(false);
 });
});

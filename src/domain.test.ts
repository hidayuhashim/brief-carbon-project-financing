import {describe,it,expect} from "vitest";
import {blank,example,evaluate,validate,reconcile,questions} from "./domain";
describe("diagnostic safeguards",()=>{
 it("keeps missing information separate from potential gaps",()=>{
  const fs=evaluate(example());
  expect(fs.find(f=>f.question.id==="RC-01")?.kind).toBe("Missing information");
  expect(fs.find(f=>f.question.id==="FS-03")?.kind).toBe("Potential gap — requires validation");
  expect(fs.find(f=>f.question.id==="PR-01")?.kind).toBe("Incomplete element");
 });
 it("rejects blank answers instead of calling them unknown",()=>{
  expect(validate(blank())).toHaveProperty("PR-01");
  expect(()=>evaluate(blank())).toThrow();
 });
 it("requires an explanation for not applicable",()=>{
  const a=example();a.answers["PR-01"].value="Not applicable";
  expect(validate(a)).toHaveProperty("PR-01.reason");
  a.answers["PR-01"].reason="Not relevant to this fictional stage.";
  expect(validate(a)).not.toHaveProperty("PR-01.reason");
  expect(evaluate(a).some(f=>f.question.id==="PR-01")).toBe(false);
 });
 it("does not create findings from all yes responses or mutate answers",()=>{
  const a=example();for(const q of questions)a.answers[q.id].value="Yes";
  const before=JSON.stringify(a);
  expect(evaluate(a)).toEqual([]);expect(JSON.stringify(a)).toBe(before);
 });
 it("preserves actions only for unchanged finding identities",()=>{
  const a=example(), fs=evaluate(a), old=reconcile(fs,{},undefined,a);
  old["PR-01:incomplete-element"]={action:"Custom action",party:"Interview participant",needsReview:false};
  expect(reconcile(fs,old,a,a)["PR-01:incomplete-element"].action).toBe("Custom action");
  a.answers["PR-01"].value="Yes";
  expect(reconcile(evaluate(a),old,a,a)).not.toHaveProperty("PR-01:incomplete-element");
  a.answers["PR-01"].value="No";
  expect(reconcile(evaluate(a),old,a,a)["PR-01:potential-gap"].action).not.toBe("Custom action");
 });
 it("requires an Other project type explanation",()=>{
  const a=example();a.profile.type="Other";
  expect(validate(a)).toHaveProperty("other");
 });
});

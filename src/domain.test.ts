import {describe,it,expect} from "vitest";
import {blank,example,evaluate,validate,reconcile,questions} from "./domain";
describe("diagnostic safeguards",()=>{
 it("keeps missing information separate from potential gaps",()=>{
  const fs=evaluate(example());
  expect(fs.find(f=>f.question.id==="issuance")?.kind).toBe("Missing information");
  expect(fs.find(f=>f.question.id==="sources")?.kind).toBe("Potential gap — requires validation");
  expect(fs.find(f=>f.question.id==="cost")?.kind).toBe("Incomplete element");
 });
 it("rejects blank answers instead of calling them unknown",()=>{
  expect(validate(blank())).toHaveProperty("cost");
  expect(()=>evaluate(blank())).toThrow();
 });
 it("requires an explanation for not applicable",()=>{
  const a=example();a.answers.cost.value="Not applicable";
  expect(validate(a)).toHaveProperty("cost");
  a.answers.cost.reason="Not relevant to this fictional stage.";
  expect(validate(a)).not.toHaveProperty("cost");
  expect(evaluate(a).some(f=>f.question.id==="cost")).toBe(false);
 });
 it("does not create findings from all yes responses or mutate answers",()=>{
  const a=example();for(const q of questions)a.answers[q.id].value="Yes";
  const before=JSON.stringify(a);
  expect(evaluate(a)).toEqual([]);expect(JSON.stringify(a)).toBe(before);
 });
 it("preserves actions only for unchanged finding identities",()=>{
  const a=example(), fs=evaluate(a), old=reconcile(fs,{});
  old["cost:Partly"]={action:"Custom action",party:"Interview participant"};
  expect(reconcile(fs,old)["cost:Partly"].action).toBe("Custom action");
  a.answers.cost.value="Yes";
  expect(reconcile(evaluate(a),old)).not.toHaveProperty("cost:Partly");
  a.answers.cost.value="No";
  expect(reconcile(evaluate(a),old)["cost:No"].action).not.toBe("Custom action");
 });
 it("requires an Other project type explanation",()=>{
  const a=example();a.profile.type="Other";
  expect(validate(a)).toHaveProperty("other");
 });
});

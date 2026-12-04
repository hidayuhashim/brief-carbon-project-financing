import {describe, expect, it} from "vitest";
import {example, evaluate, questions, validate, type Choice} from "./domain";
import {developmentStages, projectTypes} from "./config/profile";
import {fieldLimits} from "./config/validation";

describe("assessment input boundaries", () => {
  const fields = [
    {key:"reference", limit:100}, {key:"other", limit:200},
    {key:"location", limit:200}, {key:"obstacle", limit:2000},
  ] as const;
  it.each(fields)("accepts $key at its limit, rejects one over and preserves input", ({key,limit}) => {
    const a=example();if(key==="other") a.profile.type="Other";
    a.profile[key]="x".repeat(limit);expect(validate(a)).toEqual({});
    a.profile[key]+=" ";const before=structuredClone(a);
    expect(validate(a)[key]).toContain(limit.toLocaleString("en-US"));
    expect(()=>evaluate(a)).toThrow();
    expect(a).toEqual(before);
  });
  it.each([{part:"note",limit:4000},{part:"reason",limit:1000}] as const)("validates each question's $part at and over the limit", ({part,limit}) => {
    for(const q of questions) {
      const a=example();if(part==="reason") a.answers[q.id].value="Not applicable";
      a.answers[q.id][part]="x".repeat(limit);expect(validate(a)).toEqual({});
      a.answers[q.id][part]+="x";
      const before=structuredClone(a);
      expect(validate(a)[q.id+"."+part]).toContain(limit.toLocaleString("en-US"));
      expect(()=>evaluate(a)).toThrow();expect(a).toEqual(before);
    }
  });
  it("uses raw JavaScript string length for Unicode and outer whitespace", () => {
    const a=example();a.profile.reference="🌱".repeat(50);
    expect(a.profile.reference.length).toBe(fieldLimits.reference);expect(validate(a)).toEqual({});
    a.profile.reference+=" ";expect(validate(a)).toHaveProperty("reference");
    a.profile.reference=" Valid reference ";validate(a);expect(a.profile.reference).toBe(" Valid reference ");
  });
  it.each(["reference","location","other"] as const)("rejects whitespace-only required $key", key => {
    const a=example();if(key==="other")a.profile.type="Other";
    a.profile[key]=" \n\t ";expect(validate(a)).toHaveProperty(key);
  });
  it("shows the approved limit even when an over-limit required entry is all whitespace", () => {
    const a=example();a.profile.type="Other";
    for(const key of ["reference","location","other"] as const) {
      a.profile[key]=" ".repeat(fieldLimits[key]+1);
      expect(validate(a)[key]).toContain(fieldLimits[key].toLocaleString("en-US"));
      expect(a.profile[key]).toHaveLength(fieldLimits[key]+1);
    }
    a.answers["PR-01"].value="Not applicable";a.answers["PR-01"].reason=" ".repeat(1001);
    expect(validate(a)["PR-01.reason"]).toContain("1,000");
    expect(a.answers["PR-01"].reason).toHaveLength(1001);
  });
  it("accepts all supported profile values and rejects unsupported values", () => {
    for(const type of projectTypes) for(const stage of developmentStages) {
      const a=example();a.profile.type=type;a.profile.stage=stage;a.profile.other="Unlisted fictional type";
      expect(validate(a)).toEqual({});
    }
    for(const invalid of ["", "Unsupported", " Concept", 0, null]) {
      const a=example();a.profile.type=invalid as string;a.profile.stage=invalid as string;
      expect(validate(a)).toHaveProperty("type");expect(validate(a)).toHaveProperty("stage");
    }
  });
  it("accepts explicit Unknown, but distinguishes blank from unsupported responses", () => {
    const a=example();for(const q of questions)a.answers[q.id].value="Unknown";
    expect(validate(a)).toEqual({});expect(evaluate(a)).toHaveLength(14);
    a.answers["PR-01"].value="";
    expect(validate(a)["PR-01"]).toContain("Select Unknown");
    for(const invalid of ["unknown", "Unsupported", 0, null]) {
      a.answers["PR-01"].value=invalid as Choice;
      expect(validate(a)["PR-01"]).toContain("listed answers");expect(()=>evaluate(a)).toThrow();
    }
  });
  it("separates response, evidence and applicability errors without hiding input", () => {
    const a=example();a.answers["PR-01"].value="Unsupported" as Choice;a.answers["PR-01"].note="x".repeat(4001);
    a.answers["PR-02"]={value:"Not applicable",note:"x".repeat(4001),reason:" \t"};
    const before=structuredClone(a), errors=validate(a);
    expect(Object.keys(errors).sort()).toEqual(["PR-01","PR-01.note","PR-02.note","PR-02.reason"]);
    expect(a).toEqual(before);
  });
  it("checks only the active section and rechecks everything before generation", () => {
    const a=example();a.profile.reference="";a.answers["FS-02"].note="x".repeat(4001);
    expect(validate(a,1)).toEqual({});
    expect(validate(a,0)).toHaveProperty("reference");
    expect(validate(a,4)).toHaveProperty("FS-02.note");
    expect(validate(a)).toHaveProperty("reference");expect(validate(a)).toHaveProperty("FS-02.note");
    expect(()=>evaluate(a)).toThrow();
  });
  it("preserves hidden conditional values without blocking an unrelated active choice", () => {
    const a=example();a.profile.other="x".repeat(201);
    a.answers["PR-01"].reason="x".repeat(1001);a.answers["PR-01"].value="Yes";
    expect(validate(a)).toEqual({});
    a.profile.type="Other";a.answers["PR-01"].value="Not applicable";
    expect(validate(a)).toHaveProperty("other");expect(validate(a)).toHaveProperty("PR-01.reason");
    expect(a.profile.other).toHaveLength(201);expect(a.answers["PR-01"].reason).toHaveLength(1001);
  });
});

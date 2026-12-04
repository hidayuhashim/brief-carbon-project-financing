import {describe, expect, it} from "vitest";
import specification from "../../questionnaire-spec.md?raw";
import {assessorInstructions, choices, questions, QUESTIONNAIRE_VERSION, responses} from "./questionnaire";
import {developmentStages, projectTypes} from "./profile";
import {DEFAULT_RESPONSIBLE_PARTY, RULES_VERSION, ruleId, suggestedAction} from "./rules";
import {blank, evaluate, example, reconcile, validate} from "../domain";

// Compare the executable configuration to the independently approved source document.
describe("approved pilot configuration", () => {
  it("matches every approved matrix row and dimension, without dropping split questions", () => {
    const rows = [...specification.matchAll(/^### ((?:PR|RC|RA|FS)-\d{2}) — ([^\n]+)\n([\s\S]*?)(?=^### |^## 5\.)/gm)];
    expect(rows).toHaveLength(14);
    expect(new Set(questions.map(q=>q.id)).size).toBe(14);
    expect(questions.map(q=>q.id)).toEqual(rows.map(row=>row[1]));
    expect([0,1,2,3].map(section=>questions.filter(q=>q.section===section).length)).toEqual([5,3,2,4]);
    const fields = {prompt: "Question", evidencePrompt: "Evidence prompt", interpretation: "Interpretation", action: "Suggested follow-up"} as const;
    rows.forEach((row, index) => {
      const q=questions[index];
      expect(["Project readiness", "Revenue certainty", "Risk allocation", "Financing structure"][q.section]).toBe(row[2]);
      for(const [key,label] of Object.entries(fields)) {
        const expected=row[3].match(new RegExp(`\\*\\*${label}:\\*\\* ([^\\n]+)`))?.[1].trim();
        expect(q[key as keyof typeof fields]).toBe(expected);
      }
    });
  });
  it("uses the approved response meanings, instructions, profile options and versions", () => {
    expect(choices).toEqual(["Yes", "Partly", "No", "Unknown", "Not applicable"]);
    expect(responses.map(r=>r.code)).toEqual(["yes", "partly", "no", "unknown", "not-applicable"]);
    for(const response of responses) expect(specification).toContain(`| ${response.label} | ${response.meaning} |`);
    const instructions=specification.split("## 2. Instructions shown to the assessor\n\n")[1].split("\n## 3.")[0].trim().split("\n\n");
    expect([...assessorInstructions]).toEqual(instructions);
    expect(projectTypes.join("; ")).toBe(specification.match(/\| Project type \| Yes \| (.*?) \|/)?.[1]);
    expect(developmentStages.join("; ")).toBe(specification.match(/\| Development stage \| Yes \| (.*?) \|/)?.[1]);
    expect(QUESTIONNAIRE_VERSION).toBe("pilot-draft-2");
    expect(RULES_VERSION).toBe("pilot-draft-2");
  });
  it("matches approved explanations and action prefixes for every question and response", () => {
    const prefixes = {
      Partly: "For review:",
      No: "First validate the reported absence and whether it affects financing. Then, if relevant:",
      Unknown: "Request information before concluding there is a gap:",
    } as const;
    for(const q of questions) for(const response of responses) {
      const a=example();a.answers[q.id]={value:response.label,note:"Fictional interview source",reason:"Fictional applicability reason"};
      expect(ruleId(q.id,response.label)).toBe(`pilot-draft-2/${q.id}/${response.code}`);
      const finding=evaluate(a).find(f=>f.question.id===q.id);
      if(response.label==="Yes" || response.label==="Not applicable") {
        expect(finding).toBeUndefined();
        expect(suggestedAction(q,response.label)).toBeNull();
      } else {
        const template=specification.match(new RegExp(`- \\*\\*${response.label}:\\*\\* “([^”]+)”`))?.[1];
        expect(template).toBeTruthy();
        expect(finding?.explanation).toBe(template!.replace("{question}",q.prompt));
        const follow=reconcile([finding!],{},undefined,a);
        expect(follow[finding!.id]).toEqual({action:`${prefixes[response.label]} ${q.action}`,party:DEFAULT_RESPONSIBLE_PARTY,needsReview:false});
        expect(follow[finding!.id].party).toBe("To be discussed");
      }
    }
  });
  it("creates independent current-version answer slots and never migrates legacy compound answers", () => {
    const a=blank(),b=blank(),demo=example();
    expect(Object.keys(a.answers)).toEqual(questions.map(q=>q.id));
    expect(Object.keys(demo.answers)).toEqual(questions.map(q=>q.id));
    expect(validate(demo)).toEqual({});
    a.answers["PR-02"].note="Changed rights note";
    expect(a.answers["PR-03"].note).toBe("");
    expect(b.answers["PR-02"].note).toBe("");
    for(const [left,right] of [["PR-02","PR-03"],["PR-04","PR-05"],["FS-01","FS-02"]]) {
      expect(demo.answers[left]).not.toBe(demo.answers[right]);
      expect(demo.answers[left].note).not.toBe(demo.answers[right].note);
    }
    const old=example();delete old.answers["PR-02"];delete old.answers["PR-03"];
    old.answers.rights={value:"Yes",note:"Legacy compound response",reason:""};
    expect(validate(old)).toHaveProperty("PR-02");
    expect(validate(old)).toHaveProperty("PR-03");
    expect(()=>evaluate(old)).toThrow();
  });
});

import type {Assessment} from "../domain";

// Separately authored answers for the new IDs; no legacy-response migration.
// All costs, documents and arrangements below are fictional demonstration data.
export function fictionalExample(): Assessment {
  return {
    fictional: true,
    profile: {
      reference: "DEMO-001",
      type: "Mangrove restoration",
      other: "",
      location: "Fictional location",
      stage: "Feasibility",
      obstacle: "Funding needed before first credit issuance.",
    },
    answers: {
      "PR-01": {value: "Partly", note: "Fictional initial cost estimate excludes verification costs; assumptions require clarification.", reason: ""},
      "PR-02": {value: "Yes", note: "Fictional project-use rights reference recorded; no legal verification claimed.", reason: ""},
      "PR-03": {value: "Yes", note: "Fictional approval-status checklist records an application still pending. Documented status does not mean approval obtained.", reason: ""},
      "PR-04": {value: "Yes", note: "Fictional candidate methodology and selection rationale recorded; applicability remains unverified.", reason: ""},
      "PR-05": {value: "Yes", note: "Fictional validation and verification stages recorded; a verifier has not yet been appointed.", reason: ""},
      "RC-01": {value: "Unknown", note: "No issuance timeline available in this fictional case.", reason: ""},
      "RC-02": {value: "Yes", note: "Fictional price, volume and timing assumptions recorded; revenue is not guaranteed.", reason: ""},
      "RC-03": {value: "Yes", note: "Fictional spot-sales strategy recorded; no committed buyer or offtake agreement assumed.", reason: ""},
      "RA-01": {value: "Yes", note: "Fictional risk register covers delivery, issuance and revenue uncertainties for this stage.", reason: ""},
      "RA-02": {value: "Yes", note: "Fictional risk allocation table identifies proposed risk bearers; terms remain unagreed.", reason: ""},
      "FS-01": {value: "Yes", note: "Fictional funding estimate recorded in MYR with its basis and exclusions; not a funding commitment.", reason: ""},
      "FS-02": {value: "Yes", note: "Fictional funding schedule records preparation costs before first revenue, separately from the funding amount.", reason: ""},
      "FS-03": {value: "No", note: "Fictional interview respondent explicitly reports that no proposed funding sources have been identified.", reason: ""},
      "FS-04": {value: "Yes", note: "Fictional indicative investor-return assumptions recorded for a proposed equity approach; no investment secured.", reason: ""},
    },
  };
}

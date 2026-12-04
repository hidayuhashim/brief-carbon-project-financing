// Approved input limits from questionnaire-spec.md section 7.
// Use raw JavaScript string.length; do not trim or truncate stored input.
export const fieldLimits = {
  reference: 100,
  other: 200,
  location: 200,
  obstacle: 2000,
  note: 4000,
  reason: 1000,
  action: 2000,
  party: 200,
} as const;
export const profileLabels = {
  reference: "Case reference",
  type: "Project type",
  other: "Other project type",
  location: "State or location",
  stage: "Development stage",
  obstacle: "Reported financing obstacle",
} as const;

/** Entirely fictional figures for an isolated, deterministic product demo. */
export const trials = [
  {
    id: "prototype",
    label: "Put the export button in front of five editors",
    signal: "At least 3 of 5 finish an export without help.",
    observed: "2 of 5 exported. Three looked for an Export button above the waveform.",
    numerator: 2, total: 5,
    suggestion: "Make Export visible above the waveform, then repeat the same test.",
  },
  {
    id: "pricing",
    label: "Show the pricing page to five podcast editors",
    signal: "At least 3 of 5 can explain what the paid tier adds.",
    observed: "4 of 5 could explain the paid tier. One missed the limit on export length.",
    numerator: 4, total: 5,
    suggestion: "Keep the offer. Make the export-length limit clear before collecting any payments.",
  },
] as const;
export function fictionalReceipt(trial: typeof trials[number], outcome: string) {
  return [
    "WINER · FICTIONAL EXAMPLE",
    "DECISION: Is a paid launch ready?",
    "TEST: " + trial.label,
    "SUCCESS SIGNAL: " + trial.signal,
    "OBSERVED: " + trial.observed,
    "OUTCOME CHOSEN IN DEMO: " + outcome,
    "POSSIBLE NEXT STEP: " + trial.suggestion,
    "Illustration only. No user research was performed.",
  ].join("\n");
}

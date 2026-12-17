export const JOURNAL_KEY = "winer:decision-journal:v1";
export const MAX_DECISIONS = 100;
export const closing = ["keep", "revise", "stop"] as const;
export type Verdict = "open" | typeof closing[number];
export type Plan = {
  project: string;
  question: string;
  experiment: string;
  success: string;
  reviewOn: string;
};
export type Decision = Plan & {
  id: string;
  createdAt: string;
  updatedAt: string;
  revision: number;
  verdict: Verdict;
  evidence: string;
};
type JournalStore = Pick<Storage, "getItem" | "setItem">;
function validText(value: unknown, max: number, blank = false): value is string {
  return typeof value === "string" && value.trim().length <= max && (blank || value.trim().length > 0);
}
function validDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}
function validTime(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d\d:\d\d:\d\d\.\d{3}Z$/.test(value)) return false;
  return Number.isFinite(new Date(value).valueOf());
}
export function validPlan(plan: Plan) {
  return validText(plan.project, 100, true) && validText(plan.question, 1400) &&
    validText(plan.experiment, 1200) && validText(plan.success, 600) && validDay(plan.reviewOn);
}
function validRecord(value: unknown): value is Decision {
  if (!value || typeof value !== "object") return false;
  const row = value as Decision;
  return validPlan(row) && validText(row.id, 100) && validTime(row.createdAt) && validTime(row.updatedAt) &&
    Number.isSafeInteger(row.revision) && row.revision >= 1 &&
    (row.verdict === "open" || closing.includes(row.verdict)) && validText(row.evidence, 2000, row.verdict === "open");
}
export function readJournal(storage: JournalStore): Decision[] {
  const rows: unknown = JSON.parse(storage.getItem(JOURNAL_KEY) ?? "[]");
  if (!Array.isArray(rows) || rows.length > MAX_DECISIONS || !rows.every(validRecord) ||
      new Set(rows.map(row => row.id)).size !== rows.length) {
    throw new Error("Could not read the decision journal. Nothing was overwritten.");
  }
  return rows;
}
export function appendDecision(storage: JournalStore, plan: Plan, id: string, now: string) {
  const rows = readJournal(storage);
  if (rows.length >= MAX_DECISIONS) throw new Error("This journal holds up to 100 decisions. Export your history before clearing it.");
  const row: Decision = {
    project: plan.project.trim().slice(0, 100),
    question: plan.question.trim(),
    experiment: plan.experiment.trim(),
    success: plan.success.trim(),
    reviewOn: plan.reviewOn,
    id, createdAt: now, updatedAt: now, revision: 1, verdict: "open", evidence: "",
  };
  if (!validRecord(row) || rows.some(item => item.id === id)) throw new Error("Check your decision, test, success signal and review date.");
  storage.setItem(JOURNAL_KEY, JSON.stringify([row, ...rows]));
  return row;
}
export function recordReview(storage: JournalStore, id: string, expectedRevision: number, verdict: Verdict, evidence: string, now: string) {
  const rows = readJournal(storage);
  const row = rows.find(item => item.id === id);
  if (!row || row.revision !== expectedRevision) throw new Error("This entry changed in another tab. Reload the entry before saving; your text is still here.");
  const next: Decision = { ...row, verdict, evidence: evidence.trim(), updatedAt: now, revision: row.revision + 1 };
  if (!validRecord(next)) throw new Error("Add evidence before recording a decision to keep, revise or stop.");
  const updated = rows.map(item => item.id === id ? next : item);
  storage.setItem(JOURNAL_KEY, JSON.stringify(updated));
  return updated;
}
export function localDay(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((value, index) =>
    String(value).padStart(index === 0 ? 4 : 2, "0")).join("-");
}
export function reviewGroups(rows: Decision[], today: string) {
  const open = rows.filter(row => row.verdict === "open").sort((a, b) =>
    a.reviewOn.localeCompare(b.reviewOn) || b.createdAt.localeCompare(a.createdAt));
  return {
    due: open.filter(row => row.reviewOn <= today),
    upcoming: open.filter(row => row.reviewOn > today),
    closed: rows.filter(row => row.verdict !== "open").sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  };
}
export function journalText(rows: Decision[]) {
  return [
    "Winer decision journal · manual evidence, stored in this browser",
    ...rows.map(row => [
      row.project ? "Project: " + row.project : null,
      "Decision: " + row.question,
      "Test: " + row.experiment,
      "Success signal: " + row.success,
      "Review on: " + row.reviewOn,
      "Outcome: " + row.verdict,
      row.evidence ? "Evidence: " + row.evidence : null,
    ].filter(Boolean).join("\n")),
  ].join("\n\n");
}

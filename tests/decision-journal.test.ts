import assert from "node:assert/strict";
import test from "node:test";
import { appendDecision, JOURNAL_KEY, journalText, readJournal, recordReview, reviewGroups } from "../lib/decision-journal";
const when = "2026-12-17T10:00:00.000Z";
const plan = { project: "Example workspace", question: "Run a pilot?", experiment: "Show five people.", success: "Three can export.", reviewOn: "2026-12-17" };
function memory() {
  const data = new Map<string, string>();
  return { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => { data.set(key, value); } };
}
test("save a decision, make it due, review the outcome, and keep evidence in text export", () => {
  const store = memory();
  appendDecision(store, plan, "first", when);
  appendDecision(store, { ...plan, reviewOn: "2026-12-20" }, "second", when);
  assert.deepEqual(reviewGroups(readJournal(store), plan.reviewOn).due.map(r => r.id), ["first"]);
  assert.equal(reviewGroups(readJournal(store), plan.reviewOn).upcoming.length, 1);
  const result = recordReview(store, "first", 1, "revise", "Two of five could export.", when);
  assert.equal(result.find(r => r.id === "first")?.revision, 2);
  assert.match(journalText(readJournal(store)), /Evidence: Two of five could export\./);
  assert.equal(reviewGroups(readJournal(store), plan.reviewOn).closed.length, 1);
});
test("reject missing evidence and stale edits without erasing the newest outcome", () => {
  const store = memory();
  appendDecision(store, plan, "first", when);
  assert.throws(() => recordReview(store, "first", 1, "stop", " ", when), /evidence/);
  recordReview(store, "first", 1, "keep", "Five passed", when);
  assert.throws(() => recordReview(store, "first", 1, "revise", "A stale change", when), /another tab/);
  assert.equal(readJournal(store)[0].evidence, "Five passed");
});
test("malformed storage and invalid dates are not silently overwritten", () => {
  const store = memory();
  assert.throws(() => appendDecision(store, { ...plan, reviewOn: "2026-02-31" }, "first", when));
  store.setItem(JOURNAL_KEY, '[{"id":"invalid"}]');
  assert.throws(() => appendDecision(store, plan, "first", when), /Nothing was overwritten/);
  assert.equal(store.getItem(JOURNAL_KEY), '[{"id":"invalid"}]');
});

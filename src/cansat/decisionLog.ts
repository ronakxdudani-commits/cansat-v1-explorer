import type { SequenceStep } from "./types.ts";

export type DecisionEntry = {
  id: number;
  key: string;
  atMs: number;
  clock: string;
  step: SequenceStep;
  change: string;
  comRadiusMm: number;
  budgetGrams: number;
  flags: string;
};

export const DECISION_LIMIT = 8;
export const DECISION_MERGE_MS = 1000;

/**
 * Newest first. A second change of the same control inside one second
 * updates the latest line, so a slider drag is one decision.
 */
export function noteDecision(
  list: DecisionEntry[],
  next: Omit<DecisionEntry, "id">,
  now = next.atMs,
): DecisionEntry[] {
  const last = list[0];
  if (last && last.key === next.key && now - last.atMs < DECISION_MERGE_MS) {
    return [{ ...last, ...next, id: last.id, atMs: now }, ...list.slice(1)];
  }
  const id = (last?.id ?? 0) + 1;
  return [{ ...next, id, atMs: now }, ...list].slice(0, DECISION_LIMIT);
}

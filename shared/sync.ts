import type { Quote } from "./domain.ts";
// Do not overwrite edits made while a network request was in flight.
export function mergeSync(
  current: Quote[],
  sent: Quote[],
  remote: Quote[],
  conflicts: Quote[],
  makeId: () => string,
): Quote[] {
  const sentById = new Map(sent.map((q) => [q.id, q]));
  const conflictIds = new Set(conflicts.map((q) => q.id));
  const result = new Map<string, Quote>(
    remote.map((q) => [q.id, { ...q, synced: true }]),
  );
  for (const local of current) {
    const snapshot = sentById.get(local.id);
    if (conflictIds.has(local.id)) {
      result.set(makeId(), {
        ...local,
        id: "",
        code: "",
        status: "Borrador",
        revision: 0,
        synced: false,
      });
      continue;
    }
    if (
      !local.synced &&
      (!snapshot || JSON.stringify(snapshot) !== JSON.stringify(local))
    ) {
      result.set(local.id, {
        ...local,
        revision: snapshot
          ? (result.get(local.id)?.revision ?? local.revision)
          : local.revision,
        synced: false,
      });
    } else if (!result.has(local.id)) result.set(local.id, local);
  }
  return [...result.entries()].map(([id, q]) => ({ ...q, id }));
}

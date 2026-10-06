type MutationRow = { id: string };

export function mutationAffectedExpectedRows(
  rows: MutationRow[] | null,
  error: unknown,
  expectedIds: string[],
) {
  if (error || !rows || rows.length !== expectedIds.length) return false;

  const affectedIds = new Set(rows.map((row) => row.id));
  return expectedIds.every((id) => affectedIds.has(id));
}

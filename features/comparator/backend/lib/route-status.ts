import { getChain } from "../../../../core/backend/db/atlas";

export async function missingComparisonRoute(path: string): Promise<boolean> {
  const parts = path.split("/").filter(Boolean);
  if (parts[0] !== "compare" || parts.length !== 2) return false;
  const pair = parts[1]!.split("-vs-");
  if (pair.length !== 2) return true;
  const [a, b] = await Promise.all(pair.map(slug => getChain(slug)));
  return !a || !b || a.id === b.id;
}

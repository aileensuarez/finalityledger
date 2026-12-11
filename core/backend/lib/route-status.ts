import { getChain, getProfile } from "../db/atlas";

// Check record existence before streaming starts so missing atlas URLs return 404.
export async function missingAtlasRecord(path: string): Promise<boolean> {
  const parts = path.split("/").filter(Boolean);
  if (parts[0] === "chains" && parts.length === 2)
    return !(await getChain(parts[1]!));
  if (parts[0] === "routes" && parts.length === 3)
    return !(await getProfile(parts[1]!, parts[2]!));
  return false;
}

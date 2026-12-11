"use server";

import { absoluteUrl } from "../urls";
import { redirect } from "next/navigation";
import { transaction } from "./db/client";
import { profileById, rules } from "./db/atlas";
import {
  simulationSchema,
  type SimulationState,
  type Snapshot,
} from "./lib/domain";
export async function simulate(
  _previous: SimulationState,
  form: FormData,
): Promise<SimulationState> {
  const parsed = simulationSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success)
    return {
      status: "error",
      message:
        "Check the profile, confirmation count (1–1,000), hash share (0.001–0.49), value and use case.",
    };
  let id: string;
  try {
    const profile = await profileById(parsed.data.profileId);
    if (!profile)
      return {
        status: "error",
        message: "That settlement profile is no longer available.",
      };
    const assumptions = {
      ...profile.assumptions,
      stages: profile.assumptions.stages.map((stage, i) =>
        i === 0
          ? {
              ...stage,
              seconds:
                parsed.data.confirmations * profile.parameters.blockSeconds,
            }
          : stage,
      ),
    };
    const snapshot: Snapshot = {
      input: parsed.data,
      parameters: profile.parameters,
      assumptions,
      chainName: profile.chain_name,
      profileTitle: profile.title,
      rules: await rules(profile.chain_id),
    };
    id = await transaction(async (db) => {
      await db.query(
        "SELECT pg_advisory_xact_lock(hashtext('simulation-budget'))",
      );
      const count = await db.query<{ n: string }>(
        "SELECT count(*) AS n FROM simulation_runs WHERE created_at>now()-interval '1 minute'",
      );
      if (Number(count.rows[0]?.n) >= 60) throw new Error("busy");
      const row = await db.query<{ id: string }>(
        "INSERT INTO simulation_runs(profile_id,state,input,result) VALUES($1,'completed',$2,$3) RETURNING id",
        [profile.id, parsed.data, snapshot],
      );
      await db.query(
        "DELETE FROM simulation_runs WHERE created_at<now()-interval '30 days'",
      );
      return row.rows[0]!.id;
    });
  } catch {
    return {
      status: "error",
      message:
        "Unable to save this scenario. The service may be busy; please try again shortly.",
    };
  }
  // An absolute public URL works for both hydrated and plain HTML form submissions.
  // A root-relative prefixed URL would have basePath added a second time by Next.js.
  redirect(absoluteUrl(`/simulator?run=${id}#results`));
}

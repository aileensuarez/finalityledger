import { absoluteUrl } from "./urls";
export const site = {
  name: "FinalityLedger",
  description:
    "An explainable atlas of blockchain finality, confirmation risk and cross-chain settlement. Compare checkpoints, explore routes and test your assumptions.",
  url: absoluteUrl("/"),
  mode: (process.env.INDEXABLE === "true" ? "public" : "private") as
    | "public"
    | "private",
};

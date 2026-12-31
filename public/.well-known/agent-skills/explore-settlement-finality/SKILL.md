---
name: explore-settlement-finality
description: Compare blockchain settlement checkpoints and run an educational confirmation or withdrawal scenario.
---

# Explore settlement guarantees

Open the [atlas](https://finalityledger.codigoai.dev/) and call compare_finality_models. Identify the source chain, settlement destination and what the user means by finality. Cite the protocol source and review date for each selected chain.

Use the [simulator](https://finalityledger.codigoai.dev/simulator) for a specific scenario. List available scenarios first with simulate_settlement. Choose a returned profile ID. For Bitcoin, compare one and six confirmations at the same explicitly stated attacker fraction, for example 0.1. Report the modeled catch-up probability and expected wait separately.

For Ethereum or a rollup, report the relevant checkpoint instead of inventing a reversal probability. Distinguish an L2 receipt, the Ethereum checkpoint and the withdrawal challenge window. Show the selected route assumptions and label timings as estimates. Check the [methodology](https://finalityledger.codigoai.dev/methodology) and explain what the model leaves out. Never represent a simulated result as the status of a real transfer.

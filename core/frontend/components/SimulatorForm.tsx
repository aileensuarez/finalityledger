"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { simulationSchema, type SimulationInput, type Snapshot } from "../../backend/lib/domain";
import { Slot } from "../../../generated/slots";

type Model = Pick<Snapshot, "parameters" | "assumptions" | "chainName" | "rules"> & {
  id: string;
  title: string;
  defaultConfirmations: number;
};

const sessionKey = "finalityledger:scenario";

export default function SimulatorForm({ profiles, selected, requestedProfile, children }: {
  profiles: Model[];
  selected: string;
  requestedProfile?: string;
  children: ReactNode;
}) {
  const [confirmations, setConfirmations] = useState(
    profiles.find(profile => profile.id === selected)?.defaultConfirmations ?? 6,
  );
  const [scenario, setScenario] = useState<{ input: SimulationInput; stored: boolean }>();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const profileSelect = useRef<HTMLSelectElement>(null);
  const attacker = useRef<HTMLInputElement>(null);
  const value = useRef<HTMLInputElement>(null);
  const useCase = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    try {
      const stored = JSON.parse(sessionStorage.getItem(sessionKey) ?? "null");
      const previous = simulationSchema.safeParse(stored?.input);
      if (previous.success && (!requestedProfile || stored.requestedProfile === requestedProfile)
          && profiles.some(profile => Number(profile.id) === previous.data.profileId)) {
        setScenario({ input: previous.data, stored: true });
        setConfirmations(previous.data.confirmations);
      }
    } catch { /* The simulator can still run when browser storage is blocked. */ }
    setReady(true);
  }, [requestedProfile, profiles]);

  const model = profiles.find(profile => Number(profile.id) === scenario?.input.profileId);
  const snapshot: Snapshot | undefined = model && scenario ? {
    input: scenario.input,
    parameters: model.parameters,
    chainName: model.chainName,
    profileTitle: model.title,
    rules: model.rules,
    assumptions: {
      ...model.assumptions,
      stages: model.assumptions.stages.map((stage, index) => index === 0
        ? { ...stage, seconds: scenario.input.confirmations * model.parameters.blockSeconds }
        : stage),
    },
  } : undefined;

  function run(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = simulationSchema.safeParse({
      profileId: profileSelect.current?.value,
      confirmations,
      attackerShare: attacker.current?.valueAsNumber,
      valueUsd: value.current?.valueAsNumber,
      useCase: useCase.current?.value,
    });
    if (!input.success || !profiles.some(profile => Number(profile.id) === input.data.profileId)) {
      setError("Check the simulation values and try again.");
      return;
    }
    let stored = false;
    try {
      sessionStorage.setItem(sessionKey, JSON.stringify({ input: input.data, requestedProfile }));
      stored = true;
    } catch { /* Keep this result in memory if the browser blocks storage. */ }
    setScenario({ input: input.data, stored });
    setError("");
  }

  return (
    <>
      <div className="sim-layout">
        <section className="panel">
          <h2>Configure a scenario</h2>
          <noscript><p>Enable JavaScript to run the simulator in this tab.</p></noscript>
          <form className="sim-form" onSubmit={run} key={scenario?.input.profileId ?? selected} autoComplete="off">
            <fieldset disabled={!ready || profiles.length === 0} style={{ display: "contents" }}>
              <label>
                Settlement profile
                <select
                  ref={profileSelect}
                  defaultValue={scenario?.input.profileId ?? selected}
                  onChange={(event) =>
                    setConfirmations(
                      profiles.find((p) => p.id === event.target.value)
                        ?.defaultConfirmations ?? 6,
                    )
                  }
                >
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </label>
              <div className="form-grid">
                <label>
                  Confirmation count
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    value={confirmations}
                    onChange={(event) => setConfirmations(Number(event.target.value))}
                    required
                  />
                </label>
                <label>
                  Attacker hash share (PoW only)
                  <input
                    type="number"
                    ref={attacker}
                    min="0.001"
                    max="0.49"
                    step="0.001"
                    defaultValue={scenario?.input.attackerShare ?? 0.1}
                    required
                  />
                </label>
                <label>
                  Transaction value (USD)
                  <input
                    type="number"
                    ref={value}
                    min="0"
                    max="1000000000"
                    step="0.01"
                    defaultValue={scenario?.input.valueUsd ?? 2500}
                    required
                  />
                </label>
                <label>
                  Use case
                  <select ref={useCase} defaultValue={scenario?.input.useCase ?? "payment"}>
                    <option value="payment">Payment acceptance</option>
                    <option value="exchange">Exchange credit</option>
                    <option value="treasury">Treasury transfer</option>
                  </select>
                </label>
              </div>
              <p className="muted">The simulation runs in this tab. The last result stays here when you reload if browser storage is available.</p>
              <button type="submit" className="button primary">Run simulation →</button>
              <p className="form-status" role="status">{error}</p>
            </fieldset>
          </form>
        </section>
        {children}
      </div>
      {snapshot && (
        <section className="section" id="results" aria-labelledby="results-title">
          <div className="section-head">
            <div>
              <p className="eyebrow">{scenario?.stored ? "SAVED IN THIS TAB" : "CURRENT RESULT"}</p>
              <h2 id="results-title">{snapshot.profileTitle}</h2>
            </div>
          </div>
          <p role="status">
            {snapshot.input.confirmations} confirmations and ${snapshot.input.valueUsd.toLocaleString()} of scenario value.
          </p>
          <div className="results-grid">
            <Slot name="simulator.results" snapshot={snapshot} />
          </div>
        </section>
      )}
    </>
  );
}

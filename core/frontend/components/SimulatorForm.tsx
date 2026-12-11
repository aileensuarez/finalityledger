"use client";
import { useActionState, useState } from "react";
import { simulate } from "../../backend/actions";
import type {
  SimulationState,
  SimulationInput,
} from "../../backend/lib/domain";
export default function SimulatorForm({
  profiles,
  selected,
  initial,
}: {
  profiles: { id: string; title: string; confirmations: number }[];
  selected: string;
  initial?: SimulationInput;
}) {
  const [confirmations, setConfirmations] = useState(
    initial?.confirmations ??
      profiles.find((p) => p.id === selected)?.confirmations ??
      6,
  );
  const [state, action, pending] = useActionState<SimulationState, FormData>(
    simulate,
    { status: "idle" },
  );
  return (
    <form action={action} className="sim-form">
      <label>
        Settlement profile
        <select
          name="profileId"
          defaultValue={selected}
          onChange={(event) =>
            setConfirmations(
              profiles.find((p) => p.id === event.target.value)
                ?.confirmations ?? 6,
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
            name="confirmations"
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
            name="attackerShare"
            min="0.001"
            max="0.49"
            step="0.001"
            defaultValue={initial?.attackerShare ?? 0.1}
            required
          />
        </label>
        <label>
          Transaction value (USD)
          <input
            type="number"
            name="valueUsd"
            min="0"
            max="1000000000"
            step="0.01"
            defaultValue={initial?.valueUsd ?? 2500}
            required
          />
        </label>
        <label>
          Use case
          <select name="useCase" defaultValue={initial?.useCase ?? "payment"}>
            <option value="payment">Payment acceptance</option>
            <option value="exchange">Exchange credit</option>
            <option value="treasury">Treasury transfer</option>
          </select>
        </label>
      </div>
      <p className="muted">
        Illustrative inputs only. No wallet address or transaction hash is
        requested. Scenarios are retained for 30 days; their unguessable links
        can be shared.
      </p>
      <button disabled={pending} className="button primary">
        {pending ? "Computing scenario…" : "Run simulation →"}
      </button>
      <p className="form-status" role="status">
        {state.status === "error" ? state.message : ""}
      </p>
    </form>
  );
}

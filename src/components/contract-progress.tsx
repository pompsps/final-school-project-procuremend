"use client";

// src/components/contract-progress.tsx
// Step tracker for one contract.
// - contractor: sees the steps + buttons to move forward / back, with an optional note
// - developer:  sees the same steps and history, read-only

import { useState } from "react";
import { createClient } from "@/src/lib/supabase/client";
import type { Role } from "@/src/components/app-shell";
import type { ProgressLog } from "@/src/lib/getData";

const supabase = createClient();

export const STAGES = [
  { key: "work_started", label: "Work started" },
  { key: "gathering_materials", label: "Gathering materials needed" },
  { key: "work_in_progress", label: "Work in progress" },
  { key: "admin_review", label: "Subject for admin review" },
  { key: "work_finalization", label: "Work finalization" },
  { key: "completed", label: "Completed" },
] as const;

const labelOf = (key: string) =>
  STAGES.find((s) => s.key === key)?.label ?? key;

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export default function ContractProgress({
  contractId,
  contractStatus,
  stage,
  log,
  role,
  onChanged,
}: {
  contractId: number;
  contractStatus: string;
  stage: string | null;
  log: ProgressLog[];
  role: Role;
  onChanged: () => void;
}) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const idx = STAGES.findIndex((s) => s.key === stage); // -1 = not started
  const finished = stage === "completed";
  const next = idx + 1 < STAGES.length ? STAGES[idx + 1] : undefined;
  const prev = idx > 0 && !finished ? STAGES[idx - 1] : undefined;
  const canEdit =
    role === "contractor" && contractStatus === "active" && !finished;
  const pct = idx < 0 ? 0 : (idx / (STAGES.length - 1)) * 100;

  const history = [...log].sort(
    (a, b) => b.changed_at.localeCompare(a.changed_at) || b.log_id - a.log_id,
  );

  async function move(target: string) {
    setBusy(true);
    setError("");
    // the database function checks ownership, contract status and step order
    const { error } = await supabase.rpc("set_contract_stage", {
      p_contract_id: contractId,
      p_stage: target,
      p_note: note.trim() || null,
    });
    setBusy(false);

    if (error) {
      setError(error.message);
      return;
    }
    setNote("");
    onChanged();
  }

  return (
    <div className="flex flex-col gap-4 rounded border border-[#162222]/20 p-4">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm font-medium">Work progress</p>
        <p className="text-xs opacity-60">
          {idx < 0
            ? "Not started"
            : `Step ${idx + 1} of ${STAGES.length} · ${STAGES[idx].label}`}
        </p>
      </div>

      {/* stepper */}
      <div className="relative">
        {/* line behind the circles; the green part grows with progress */}
        <div className="absolute left-[8.33%] right-[8.33%] top-2.5 h-px bg-[#d8d8d2]">
          <div
            className="h-full bg-[#2E7D52] transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>

        <ol className="relative grid grid-cols-6 gap-1">
          {STAGES.map((s, i) => {
            const done = i < idx || (finished && i === idx);
            const current = i === idx && !finished;
            return (
              <li key={s.key} className="flex flex-col items-center">
                <span
                  className={`z-10 flex h-5 w-5 items-center justify-center rounded-full border-2 text-[10px] text-white ${
                    done
                      ? "border-[#2E7D52] bg-[#2E7D52]"
                      : current
                        ? "border-[#2E7D52] bg-white"
                        : "border-[#d0d0ca] bg-white"
                  }`}>
                  {done && "✓"}
                  {current && (
                    <span className="block h-2 w-2 rounded-full bg-[#2E7D52]" />
                  )}
                </span>
                <p
                  className={`mt-2 text-center text-[11px] leading-tight ${
                    done || current ? "font-medium" : "opacity-50"
                  }`}>
                  {s.label}
                </p>
              </li>
            );
          })}
        </ol>
      </div>

      {/* contractor controls, or a short explanation of why there are none */}
      {canEdit ? (
        <div className="flex flex-col gap-2 rounded border border-[#162222]/20 p-3">
          <label htmlFor={`note-${contractId}`} className="text-xs opacity-60">
            Update note (optional)
          </label>
          <textarea
            id={`note-${contractId}`}
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What changed? The developer will see this."
            className="rounded border border-[#162222]/20 p-2 text-sm"
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex flex-wrap gap-2">
            {next && (
              <button
                type="button"
                disabled={busy}
                onClick={() => move(next.key)}
                className="rounded bg-[#2E7D52] px-3 py-2 text-xs text-white disabled:opacity-50">
                {idx < 0
                  ? "Start work"
                  : next.key === "completed"
                    ? "Mark as completed (closes the contract)"
                    : `Move to: ${next.label}`}
              </button>
            )}
            {prev && (
              <button
                type="button"
                disabled={busy}
                onClick={() => move(prev.key)}
                className="rounded border border-[#162222]/20 px-3 py-2 text-xs hover:bg-[#2E7D52]/10 disabled:opacity-50">
                Back to: {prev.label}
              </button>
            )}
          </div>
        </div>
      ) : (
        <p className="text-xs opacity-60">
          {finished
            ? "This contract is completed."
            : role === "developer"
              ? "You are viewing progress. Only the contractor can update it."
              : "Progress can start once this contract is active."}
        </p>
      )}

      {/* history */}
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Progress history</p>
        {history.length === 0 ? (
          <p className="text-xs opacity-60">No updates yet.</p>
        ) : (
          history.map((h) => (
            <div
              key={h.log_id}
              className="border-l-2 border-[#2E7D52] pl-3 text-sm">
              <p>
                {labelOf(h.stage)}{" "}
                <span className="text-xs opacity-60">
                  · {fmt(h.changed_at)}
                </span>
              </p>
              {h.note && <p className="text-xs opacity-80">{h.note}</p>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

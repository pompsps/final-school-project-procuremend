"use client";

// src/components/po-progress.tsx
// Work-progress stepper for ONE purchase order. Render one per PO.
// - contractor: can move the PO forward / back a step, with an optional note
// - developer:  sees the steps and history, read-only
// Controls and history sit in collapsible <details> so a contract with many POs stays compact.

import { useState } from "react";
import { createClient } from "@/src/lib/supabase/client";
import type { Role } from "@/src/components/app-shell";
import type { ProgressLog } from "@/src/lib/getData";
import { CheckIcon } from "@heroicons/react/16/solid";

const supabase = createClient();

export const STAGES = [
  { key: "work_started", label: "Work started" },
  { key: "gathering_materials", label: "Gathering materials needed" },
  { key: "work_in_progress", label: "Work in progress" },
  { key: "admin_review", label: "Subject for admin review" },
  { key: "work_finalization", label: "Work finalization" },
  { key: "completed", label: "Completed" },
] as const;

// PO statuses where the contractor is allowed to update the work stage
const EDITABLE_STATUSES = [
  "issued",
  "acknowledged",
  "processing",
  "partially_delivered",
  "fully_delivered",
];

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

export default function POProgress({
  poId,
  poStatus,
  stage,
  log,
  role,
  onChanged,
}: {
  poId: number;
  poStatus: string;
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
    role === "contractor" && EDITABLE_STATUSES.includes(poStatus) && !finished;
  const pct = idx < 0 ? 0 : (idx / (STAGES.length - 1)) * 100;

  const history = [...log].sort(
    (a, b) => b.changed_at.localeCompare(a.changed_at) || b.log_id - a.log_id,
  );

  async function move(target: string) {
    setBusy(true);
    setError("");
    // the database function checks ownership, PO status and step order
    const { error } = await supabase.rpc("set_po_stage", {
      p_po_id: poId,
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

  const hint = finished
    ? "Work on this purchase order is completed."
    : poStatus === "cancelled"
      ? "This purchase order was cancelled."
      : poStatus === "draft"
        ? "Work can start once this purchase order is issued."
        : role === "developer"
          ? "Read-only. Only the contractor updates progress."
          : null;

  return (
    <div className="mt-2 flex flex-col gap-3 border-t border-[#162222]/10 pt-3">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-xs font-medium">Work progress</p>
        <p className="text-[11px] opacity-60">
          {idx < 0
            ? "Not started"
            : `Step ${idx + 1} of ${STAGES.length} · ${STAGES[idx].label}`}
        </p>
      </div>

      {/* compact stepper */}
      <div className="relative">
        <div className="absolute left-[8.33%] right-[8.33%] top-2 h-px bg-[#d8d8d2]">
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
                  className={`z-10 flex h-4 w-4 items-center justify-center rounded-full border-2 text-[9px] text-white ${
                    done
                      ? "border-[#2E7D52] bg-[#2E7D52]"
                      : current
                        ? "border-[#2E7D52] bg-white"
                        : "border-[#d0d0ca] bg-white"
                  }`}>
                  {done && (
                    <div className="w-3">
                      <CheckIcon />
                    </div>
                  )}
                  {current && (
                    <span className="block h-1.5 w-1.5 rounded-full bg-[#2E7D52]" />
                  )}
                </span>
                <p
                  className={`mt-1.5 text-center text-[10px] leading-tight ${
                    done || current ? "font-medium" : "opacity-50"
                  }`}>
                  {s.label}
                </p>
              </li>
            );
          })}
        </ol>
      </div>

      {hint && <p className="text-[11px] opacity-60">{hint}</p>}

      {/* contractor controls */}
      {canEdit && (
        <details className="rounded border border-[#162222]/20 p-2 text-sm">
          <summary className="cursor-pointer text-xs">Update progress</summary>
          <div className="mt-2 flex flex-col gap-2">
            <label htmlFor={`po-note-${poId}`} className="text-xs opacity-60">
              Update note (optional)
            </label>
            <textarea
              id={`po-note-${poId}`}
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
                      ? "Mark as completed (closes this PO)"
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
        </details>
      )}

      {/* history */}
      <details className="text-sm">
        <summary className="cursor-pointer text-xs">
          Progress history ({history.length})
        </summary>
        <div className="mt-2 flex flex-col gap-2">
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
      </details>
    </div>
  );
}

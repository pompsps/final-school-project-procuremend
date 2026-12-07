"use client";

// src/components/procurement-card.tsx
// Detail panel for the request selected in the list.
// It receives the selected request_id (not an array index), so it still shows
// the right request when a status filter is active.

import { useAccount } from "@/src/components/app-shell";
import { ProcurementRow, counterpartName } from "@/src/lib/getData";

export function ProcurementCard({
  procurements,
  activeProcurement,
}: {
  procurements: ProcurementRow[];
  activeProcurement: number | null;
}) {
  const account = useAccount();

  // nothing selected yet -> fall back to the first request
  const p =
    procurements.find((r) => r.request_id === activeProcurement) ??
    procurements[0];

  if (!p || !account) {
    return (
      <div className="rounded border border-[#162222]/20 p-4 text-sm opacity-60">
        Select a request to see its details.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 rounded border border-[#162222]/20 p-4">
      <div className="flex w-full justify-between">
        <div>
          <p className="text-lg">{p.title}</p>
          <p className="text-sm">{counterpartName(p, account.role)}</p>
        </div>
        <div className="text-sm">{p.request_number}</div>
      </div>

      <div className="flex flex-col">
        <span>Category</span>
        <span className="text-sm">{p.category ?? "-"}</span>
      </div>

      <span>Description</span>
      <div className="min-h-50 whitespace-pre-wrap rounded-lg border border-[#162222]/20 p-2 text-sm">
        {p.description}
      </div>
    </div>
  );
}

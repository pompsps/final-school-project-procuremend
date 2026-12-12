"use client";

// src/app/contractor/pages/contracts.tsx
import {
  ContractRow,
  ownerColumn,
  counterpartSelect,
  counterpartName,
} from "@/src/lib/getData";
import { createClient } from "@/src/lib/supabase/client";
import { useAccount } from "@/src/components/app-shell";
import PageLoading from "@/src/components/page-loading";
import POProgress, { STAGES } from "@/src/components/po-progress";
import { useEffect, useState } from "react";

const supabase = createClient();

const peso = (n: number | null | undefined) =>
  n == null
    ? "-"
    : Number(n).toLocaleString("en-PH", { style: "currency", currency: "PHP" });

const fmtDate = (d: string | null | undefined) =>
  d
    ? new Date(d).toLocaleDateString("en-PH", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      })
    : "-";

// lowercase: these must match the values stored in contracts.status
const STATUSES = ["active", "in_review", "completed"] as const;
const statusLabel = (s: string) => s.replace(/_/g, " ");

export function Contracts() {
  const account = useAccount();
  const [contracts, setContracts] = useState<ContractRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  // the selected contract's id (not an array index)
  const [activeContract, setActiveContract] = useState<number | null>(null);
  // bump this to re-run the query after the contractor updates a stage
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    if (!account) return;
    const { role, id } = account;

    async function load() {
      try {
        // ONE query: each contract comes with its purchase orders nested inside it
        const { data, error } = await supabase
          .from("contracts")
          .select(
            `contract_id, title, status, description, due_date, ${counterpartSelect(role)},
             purchase_orders(po_id, po_number, title, status, description, notes,
               order_date, expected_delivery_date, total_amount, progress_stage,
               po_progress_log(log_id, stage, note, changed_at),
               purchase_order_items(item_id, item_description, unit, quantity, unit_price, line_total))`,
          )
          .eq(ownerColumn(role), id)
          .order("created_at", { ascending: false })
          .returns<ContractRow[]>();

        if (error) console.error(error);
        setContracts(data ?? []);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [account, refresh]);

  if (loading || !account) return <PageLoading />;

  const visible =
    filter === "all" ? contracts : contracts.filter((c) => c.status === filter);

  // the card follows the list: selected contract, or the first visible one
  const selected =
    visible.find((c) => c.contract_id === activeContract) ?? visible[0];

  const pills = [
    { key: "all", label: "All", count: contracts.length },
    ...STATUSES.map((s) => ({
      key: s,
      label: statusLabel(s),
      count: contracts.filter((c) => c.status === s).length,
    })),
  ];

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-2">
      <div className="mb-3 flex shrink-0 flex-col gap-2">
        <span className="text-3xl font-bold">Contracts</span>
        <span className="text-sm">Manage and update your contracts.</span>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-12 grid-rows-[minmax(0,1fr)] gap-2">
        {/* left: list of contracts */}
        <div className="col-span-4 min-h-0">
          <div className="flex h-full min-h-0 flex-col gap-5 rounded border border-[#162222]/20 p-4">
            <div className="flex shrink-0 flex-col gap-2">
              <span className="text-xl">View Contract!</span>
              <span className="text-xs">
                Click a contract to view more information!
              </span>
            </div>

            <div className="flex shrink-0 flex-wrap justify-between gap-2 border-y border-[#162222]/20 py-2">
              {pills.map((b) => (
                <button
                  key={b.key}
                  type="button"
                  aria-pressed={filter === b.key}
                  onClick={() => setFilter(b.key)}
                  className={`min-w-20 rounded-full border p-2 text-xs capitalize transition-colors ${
                    filter === b.key
                      ? "border-[#2E7D52] bg-[#2E7D52] text-white"
                      : "border-[#162222]/20 hover:bg-[#2E7D52]/10"
                  }`}>
                  {b.label} ({b.count})
                </button>
              ))}
            </div>

            <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto">
              {visible.length === 0 ? (
                <div className="p-4 text-center opacity-60">Nothing here.</div>
              ) : (
                visible.map((c) => (
                  <button
                    key={c.contract_id}
                    type="button"
                    onClick={() => setActiveContract(c.contract_id)}
                    className={`relative flex min-h-28 w-full shrink-0 flex-col gap-2 rounded-xl border p-2 text-left transition-colors hover:bg-(--muted)/20 ${
                      selected?.contract_id === c.contract_id
                        ? "border-[#2E7D52] bg-[#2E7D52]/5"
                        : "border-[#162222]/30"
                    }`}>
                    <div className="min-w-0 pr-24 flex flex-col gap-1">
                      <span className="text-xs opacity-60">
                        Contract #{c.contract_id}
                      </span>
                      <span className="text-sm font-bold">{c.title}</span>
                      <span className="text-xs opacity-60">
                        {counterpartName(c, account.role)}
                      </span>
                    </div>
                    <span className="text-xs">
                      {c.purchase_orders?.length ?? 0} purchase order
                      {(c.purchase_orders?.length ?? 0) === 1 ? "" : "s"}
                    </span>
                    <span className="absolute right-0 top-0 m-2 rounded bg-black/5 px-2 py-0.5 text-xs capitalize">
                      {statusLabel(c.status)}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* right: the selected contract and its purchase orders */}
        <div className="col-span-8 min-h-0 overflow-y-auto">
          <ContractCard
            contract={selected}
            onChanged={() => setRefresh((n) => n + 1)}
          />
        </div>
      </div>
    </div>
  );
}

function ContractCard({
  contract,
  onChanged,
}: {
  contract: ContractRow | undefined;
  onChanged: () => void;
}) {
  const account = useAccount();

  if (!contract || !account) {
    return (
      <div className="rounded border border-[#162222]/20 p-4 text-sm opacity-60">
        No contract selected.
      </div>
    );
  }

  const orders = contract.purchase_orders ?? [];
  const ordered = orders
    .filter((po) => po.status !== "cancelled")
    .reduce((sum, po) => sum + Number(po.total_amount ?? 0), 0);

  // The contract's overall progress is not stored: it is the EARLIEST stage among its
  // active POs (draft and cancelled ones don't count yet).
  const tracked = orders.filter(
    (po) => po.status !== "cancelled" && po.status !== "draft",
  );
  const completedCount = tracked.filter(
    (po) => po.progress_stage === "completed",
  ).length;
  const earliest = tracked.length
    ? Math.min(
        ...tracked.map((po) =>
          STAGES.findIndex((s) => s.key === po.progress_stage),
        ),
      )
    : -1;
  const overallLabel = earliest < 0 ? "Not started" : STAGES[earliest].label;

  const summary = [
    { label: "STATUS", content: statusLabel(contract.status) },
    { label: "DUE DATE", content: fmtDate(contract.due_date) },
    { label: "TOTAL ORDERED", content: peso(ordered) },
  ];

  return (
    <div className="flex flex-col gap-3 rounded border border-[#162222]/20 p-4">
      <div className="flex w-full justify-between">
        <div>
          <span className="text-lg">{contract.title}</span>
          <span className="text-sm">
            {counterpartName(contract, account.role)}
          </span>
        </div>
        <div className="text-sm">Contract #{contract.contract_id}</div>
      </div>

      <div className="grid w-full grid-cols-3 overflow-auto rounded border border-[#162222]/20">
        {summary.map((s) => (
          <div
            key={s.label}
            className="border-r border-[#162222]/20 px-2 py-5 text-sm last:border-0 flex flex-col">
            <span className="text-xs opacity-60">{s.label}</span>
            <span className="capitalize">{s.content}</span>
          </div>
        ))}
      </div>

      <div className="flex items-baseline justify-between gap-2 rounded border border-[#162222]/20 p-3 text-sm">
        <span className="opacity-60">Overall progress</span>
        <span>
          {tracked.length === 0
            ? "No active purchase orders yet"
            : `${overallLabel} · ${completedCount} of ${tracked.length} purchase orders completed`}
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-xs opacity-60">Description</span>
        <span className="whitespace-pre-wrap text-sm">
          {contract.description ?? "-"}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">
          Purchase orders ({orders.length})
        </span>

        {orders.length === 0 ? (
          <span className="text-sm opacity-60">
            No purchase orders under this contract yet.
          </span>
        ) : (
          orders.map((po) => (
            <div
              key={po.po_id}
              className={`flex flex-col rounded border border-[#162222]/20 p-3 text-sm gap-2 ${statusLabel(po.status) === "completed" && `outline-2 outline-green-300`}`}>
              <div className="flex justify-between gap-2">
                <span>
                  <span className="opacity-60">{po.po_number}</span>
                </span>
                <span
                  className={`shrink-0 rounded bg-black/5 px-2 py-0.5 text-xs capitalize ${statusLabel(po.status) === "completed" && `bg-green-300`}`}>
                  {statusLabel(po.status)}
                </span>
              </div>
              <span className="font-bold">{po.title}</span>

              <span className="text-xs opacity-60">
                Ordered {fmtDate(po.order_date)} · Expected{" "}
                {fmtDate(po.expected_delivery_date)} · {peso(po.total_amount)}
              </span>

              {po.description && <p className="text-xs">{po.description}</p>}
              {po.notes && (
                <p className="text-xs opacity-60">Notes: {po.notes}</p>
              )}

              {(po.purchase_order_items?.length ?? 0) > 0 && (
                <span className="text-xs opacity-80">
                  Items:{" "}
                  <div className="border rounded border-[#162222]/20 ">
                    <div className="p-2 grid grid-cols-4">
                      <div>
                        <span>Description</span>
                      </div>
                      <div>
                        <span>Quantity</span>
                      </div>
                      <div>
                        <span>Price per Unit</span>
                      </div>
                      <div>
                        <span>Total</span>
                      </div>
                    </div>
                    {po.purchase_order_items!.map((it) => {
                      return (
                        <div key={it.item_id} className="p-2 grid grid-cols-4">
                          <div>
                            <span> {it.item_description}</span>
                          </div>
                          <div>
                            <span>
                              {it.quantity} {it.unit}
                            </span>
                          </div>
                          <div>{peso(it.unit_price)}</div>
                          <div>{peso(it.line_total)}</div>
                        </div>
                      );
                    })}
                  </div>
                </span>
              )}

              {/* each PO has its OWN work stage and history */}
              <POProgress
                poId={po.po_id}
                poStatus={po.status}
                stage={po.progress_stage ?? null}
                log={po.po_progress_log ?? []}
                role={account.role}
                onChanged={onChanged}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

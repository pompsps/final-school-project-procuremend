"use client";

import { createClient } from "@/src/lib/supabase/client";

import { useEffect, useState } from "react";
import PageLoading from "@/src/components/page-loading";

import {
  counterpartName,
  counterpartSelect,
  ownerColumn,
  PORow,
} from "@/src/lib/getData";
import { useAccount } from "@/src/components/app-shell";

const supabase = createClient();

// pills only show for statuses that actually exist in the list
const STATUSES = [
  "draft",
  "issued",
  "acknowledged",
  "processing",
  "partially_delivered",
  "fully_delivered",
  "completed",
  "cancelled",
] as const;

const statusLabel = (s: string) => s.replace(/_/g, " ");

const peso = (n: number | null) =>
  n == null
    ? "-"
    : n.toLocaleString("en-PH", { style: "currency", currency: "PHP" });

export function PurchaseOrders() {
  const account = useAccount();
  const [purchaseOrder, setPurchaseOrder] = useState<PORow[]>([]);
  const [loading, setLoading] = useState(true);
  // index into the FULL purchaseOrder array (PurchaseOrderCard picks by index)
  const [activePO, setActivePO] = useState(0);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    if (!account) return;
    async function load() {
      try {
        // all three run at the same time
        const { data } = await supabase
          .from("purchase_orders")
          .select(
            `po_id, po_number, title, status, order_date, total_amount, expected_delivery_date, purchase_order_items(item_id, item_description, unit, quantity, unit_price, quantity_received, line_total), ${counterpartSelect(account!.role)}`,
          )
          .eq(ownerColumn(account!.role), account!.id)
          .order("created_at", { ascending: false })
          .returns<PORow[]>();

        setPurchaseOrder(data ?? []);
      } finally {
        setLoading(false); // runs even on an early return or an error
      }
    }
    load();
  }, [account]);

  if (loading || !account) return <PageLoading />;

  const total = purchaseOrder.length;
  const awaiting = purchaseOrder.filter(
    (p) =>
      p.status !== "completed" &&
      p.status !== "cancelled" &&
      p.status !== "draft" &&
      p.status !== "partially_delivered",
  ).length;
  const in_progress = purchaseOrder.filter((p) => p.status === "issued").length;
  const completed = purchaseOrder.filter(
    (p) => p.status === "completed",
  ).length;

  const list = [
    { label: "ALL ORDERS", num: total },
    { label: "AWAITING APPROVAL", num: awaiting },
    { label: "IN PROGRESS", num: in_progress },
    { label: "DELIVERED", num: completed },
  ];

  const pills = [
    { key: "all", label: "All", count: purchaseOrder.length },
    ...STATUSES.map((s) => ({
      key: s as string,
      label: statusLabel(s),
      count: purchaseOrder.filter((p) => p.status === s).length,
    })).filter((p) => p.count > 0),
  ];

  // keep each PO's index in the full array so PurchaseOrderCard still works by index
  const visible = purchaseOrder
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => filter === "all" || p.status === filter);

  // when the filter changes, select the first PO that matches it
  function pickFilter(key: string) {
    setFilter(key);
    const first = purchaseOrder.findIndex(
      (p) => key === "all" || p.status === key,
    );
    setActivePO(first < 0 ? 0 : first);
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-2">
      <div className="mb-3 flex shrink-0 flex-col gap-2">
        <p className="text-3xl font-bold">Purchase Orders</p>
        <p className="text-sm">
          Contract items, order status, and delivery tracking in one place.
        </p>
      </div>

      <div className="grid w-full shrink-0 grid-cols-2 gap-2 text-sm text-(--forest-deep) lg:grid-cols-4">
        {list.map((l) => (
          <div
            key={l.label}
            className="grid grid-rows-2 gap-4 rounded border border-[#162222]/20 p-2">
            <p className="text-xs">{l.label}</p>
            <p className="text-xl font-bold">{l.num}</p>
          </div>
        ))}
      </div>

      {/* one row that is exactly as tall as the space left over */}
      <div className="grid min-h-0 flex-1 grid-cols-12 grid-rows-[minmax(0,1fr)] gap-2">
        {/* left: list of purchase orders */}
        <div className="col-span-4 min-h-0">
          <div className="flex h-full min-h-0 flex-col gap-5 rounded border border-[#162222]/20 p-4">
            <div className="flex shrink-0 flex-col gap-2">
              <p className="text-xl">Purchase orders</p>
              <p className="text-xs">
                Select an order to view scope and delivery
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap justify-between gap-2 border-y border-[#162222]/20 py-2">
              {pills.map((b) => (
                <button
                  key={b.key}
                  type="button"
                  aria-pressed={filter === b.key}
                  onClick={() => pickFilter(b.key)}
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
                visible.map(({ p, i }) => (
                  <button
                    key={p.po_id}
                    type="button"
                    onClick={() => setActivePO(i)}
                    className={`relative flex min-h-28 w-full shrink-0 flex-col gap-2 rounded-xl border p-2 text-left transition-colors hover:bg-(--muted)/20 ${
                      activePO === i
                        ? "border-[#2E7D52] bg-[#2E7D52]/5"
                        : "border-[#162222]/30"
                    }`}>
                    {/* pr-24 leaves room for the status badge in the corner */}
                    <div className="min-w-0 pr-24">
                      <p className="text-xs opacity-60">{p.po_number}</p>
                      <p className="text-sm font-bold">{p.title}</p>
                      <p className="text-xs opacity-60">
                        {counterpartName(p, account.role)}
                      </p>
                    </div>
                    <div className="flex w-full justify-between gap-2 text-xs">
                      <span>{peso(p.total_amount)}</span>
                      <span className="opacity-60">
                        {p.order_date
                          ? new Date(p.order_date).toLocaleDateString("en-PH", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                              timeZone: "UTC",
                            })
                          : "-"}
                      </span>
                    </div>
                    <span className="absolute right-0 top-0 m-2 rounded bg-black/5 px-2 py-0.5 text-xs capitalize">
                      {statusLabel(p.status)}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* right: the selected purchase order (card unchanged) */}
        <div className="col-span-8 min-h-0 overflow-y-auto rounded border border-[#162222]/20 p-4">
          {purchaseOrder[activePO] ? (
            <PurchaseOrderCard
              purchaseOrder={purchaseOrder}
              activePO={activePO}
            />
          ) : (
            <p className="text-sm opacity-60">No purchase order selected.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function PurchaseOrderCard({
  purchaseOrder,
  activePO,
}: {
  purchaseOrder: PORow[];
  activePO: number;
}) {
  const total = purchaseOrder
    .filter((p, i) => i === activePO)
    .map((p) => peso(p.total_amount));

  const date = purchaseOrder
    .filter((p, i) => i === activePO)
    .map((p) =>
      p.order_date
        ? new Date(p.order_date).toLocaleDateString("en-PH", {
            month: "short",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC",
          })
        : "-",
    );

  const contractor = purchaseOrder
    .filter((p, i) => i === activePO)
    .map((p) => p.contractor_table?.contractor_name);

  const list = [
    { label: "ORDERS TOTAL", content: total },
    { label: "ORDER DATE", content: date },
    { label: "QUOTATION BY", content: contractor },
  ];

  const po = purchaseOrder[activePO];
  const items = po.purchase_order_items ?? [];

  return (
    <div>
      <div>
        {purchaseOrder
          .filter((p, i) => i === activePO)
          .map((p) => {
            return (
              <a key={p.title} className="p-4 gap-2 flex flex-col">
                <div className="flex w-full justify-between">
                  <div>
                    <p className="text-lg">{p.title}</p>
                    <p className="text-sm">
                      {" "}
                      {p.developer_table?.developer_name}
                    </p>
                  </div>
                  <div className="text-sm">{p.po_number}</div>
                </div>
                <div className="grid grid-cols-3 w-full rounded border border-[#162222]/20 overflow-auto">
                  {list.map((l) => {
                    return (
                      <div
                        key={l.label}
                        className="border-r border-[#162222]/20 px-2 py-5 last:border-0 text-sm gap-2 flex flex-col">
                        <div>
                          <span className="text-[#162222]/50">{l.label}</span>
                        </div>
                        <div>{l.content}</div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-col">
                  <span>Items required for work</span>
                  <span className="text-xs">
                    Review the ordered scope and quantities.
                  </span>
                </div>
                <div className="grid grid-cols-12 w-full">
                  <div className="col-span-7">
                    <span>ITEM / SPECIFICATION</span>
                  </div>
                  <div>
                    <span>QTY</span>
                  </div>
                  <div className="col-span-2">
                    <span>UNIT PRICE</span>
                  </div>
                  <div className="col-span-2">
                    <span>TOTAL</span>
                  </div>
                </div>
                <div className="border border-[#162222]/20 rounded p-2">
                  {/* <span>{items.length} line items</span> */}
                  <div className="flex flex-col gap-2">
                    {items.map((p) => {
                      return (
                        <div key={p.item_id} className="grid grid-cols-12 ">
                          <div className="col-span-7">{p.item_description}</div>
                          <div className="text-sm text-[#162222]/50">
                            {p.quantity} {p.unit}
                          </div>
                          <div className="col-span-2 text-sm">
                            {peso(p.unit_price)}
                          </div>
                          <div className="text-sm">{peso(p.line_total)}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </a>
            );
          })}
      </div>
    </div>
  );
}

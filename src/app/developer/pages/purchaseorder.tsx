"use client";

import { createClient } from "@/src/lib/supabase/client";

import { useEffect, useState } from "react";
import PageLoading from "@/src/components/page-loading";

import {
  ContractorRow,
  counterpartSelect,
  ownerColumn,
  PORow,
} from "@/src/lib/getData";
import Procurements from "./procurements";
import { ListBulletIcon } from "@heroicons/react/16/solid";
import { useAccount } from "@/src/components/app-shell";

const supabase = createClient();

const STATUSES = [
  "draft",
  "issued",
  "processing",
  "partially_delivered",
  "completed",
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
  const [contractor, setContractor] = useState<ContractorRow | null>(null);
  const [activePO, setActivePO] = useState(0);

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

  if (loading) return <PageLoading />;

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

  return (
    <div className="grid w-full grid-cols-12 gap-2">
      <div className="col-span-12 mb-5 flex flex-col gap-2">
        <p className="text-3xl font-bold">Purchase Orders</p>
        <p className="text-sm">
          Contract items, order status, and delivery tracking in one place.
        </p>
      </div>

      <div className="col-span-12 grid w-full grid-cols-2 gap-2 text-sm text-(--forest-deep) lg:grid-cols-4">
        {list.map((l) => (
          <div
            key={l.label}
            className="grid grid-rows-2 gap-4 rounded border border-[#162222]/20 p-2">
            <p className="text-xs">{l.label}</p>
            <p className="text-xl font-bold">{l.num}</p>
          </div>
        ))}
      </div>

      <div className="col-span-4 border border-[#162222]/20 rounded p-4 gap-2 flex flex-col">
        <div>
          <p>Purchase orders</p>
          <p className="text-xs ">Select an order to view scope and delivery</p>
        </div>
        <div className="flex flex-col gap-1">
          {purchaseOrder.map((p, i) => {
            return (
              <a
                key={p.po_id}
                className="text-sm border border-[#162222]/20 rounded p-2 py-4 gap-1 flex flex-col justify-center hover:bg-(--forest)/20"
                onClick={() => setActivePO(i)}>
                <div className="text-xs font-bold flex justify-between">
                  <div>{p.title}</div>
                  <div className="text-sm">
                    <p>{peso(p.total_amount)}</p>
                  </div>
                </div>
                <div className="flex w-full gap-2 text-xs justify-between">
                  <div className="flex gap-2">
                    <div>
                      <p>{p.po_number}</p>
                    </div>
                    -
                    <div>
                      <p>{p.contractor_table?.contractor_name}</p>
                    </div>
                  </div>
                  <div>
                    {p.order_date
                      ? new Date(p.order_date).toLocaleDateString("en-PH", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          timeZone: "UTC",
                        })
                      : "-"}
                  </div>
                </div>
                <span className="rounded bg-black/5 font-bold px-2 py-1 w-fit text-xs capitalize">
                  {statusLabel(p.status)}
                </span>
              </a>
            );
          })}
        </div>
      </div>
      <div className="col-span-8 border rounded border-[#162222]/20 p-4">
        <PurchaseOrderCard purchaseOrder={purchaseOrder} activePO={activePO} />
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

  const company = purchaseOrder
    .filter((p, i) => i === activePO)
    .map((p) => p.developer_table?.developer_name);

  const list = [
    { label: "ORDERS TOTAL", content: total },
    { label: "ORDER DATE", content: date },
    { label: "CONTRACT", content: company },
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
                <div className="grid grid-cols-3 w-full rounded-2xl border border-[#162222]/20 overflow-auto">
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
                  <span>Items required by contract</span>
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
                {/* <span>{items.length} line items</span> */}
                <div className="flex flex-col gap-2">
                  {items.map((p) => {
                    return (
                      <div
                        key={p.item_id}
                        className="border border-[#162222]/20 rounded p-2 py-5 grid grid-cols-12">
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
              </a>
            );
          })}
      </div>
    </div>
  );
}

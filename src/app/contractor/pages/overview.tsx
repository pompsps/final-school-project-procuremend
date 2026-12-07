"use client";

import { POChart, ProcurementChart } from "@/src/components/chart";
import { createClient } from "@/src/lib/supabase/client";
import { Suspense } from "react";
import { useEffect, useState } from "react";
import PageLoading from "@/src/components/page-loading";

import {
  ContractRow,
  ContractorRow,
  PORow,
  ProcurementRow,
} from "@/src/lib/getData";
import Procurements, { ProcurementTable } from "./procurements";

const supabase = createClient();

export default function Overview() {
  const [purchaseOrder, setPurchaseOrder] = useState<PORow[]>([]);
  const [contracts, setContracts] = useState<ContractRow[]>([]);
  const [request, setRequest] = useState<ProcurementRow[]>([]);
  const [procurements, setProcurements] = useState<ProcurementRow[]>([]);
  const [contractor, setContractor] = useState<ContractorRow | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        const { data: profile, error } = await supabase
          .from("contractor_table")
          .select("contractor_id, contractor_name")
          .eq("auth_user_id", user.id)
          .maybeSingle<ContractorRow>();
        if (error) console.error(error);
        if (!profile) return;

        setContractor(profile);
        const id = profile.contractor_id;

        // all three run at the same time
        const [c, po, pr] = await Promise.all([
          supabase
            .from("contracts")
            .select(
              "contract_id, title, status, due_date, developer_table(developer_name)",
            )
            .eq("contractor_id", id)
            .order("created_at", { ascending: false })
            .returns<ContractRow[]>(),
          supabase
            .from("purchase_orders")
            .select(
              "po_id, po_number, title, status, order_date, total_amount, expected_delivery_date, developer_table(developer_name)",
            )
            .eq("contractor_id", id)
            .order("created_at", { ascending: false })
            .returns<PORow[]>(),
          supabase
            .from("procurement_requests")
            .select(
              "request_id, request_number, title, category, created_at, status, estimated_cost, quoted_amount, needed_by, developer_table(developer_name)",
            )
            .eq("contractor_id", id)
            .order("created_at", { ascending: false })
            .returns<ProcurementRow[]>(),
        ]);

        if (c.error) console.error(c.error);
        if (po.error) console.error(po.error);
        if (pr.error) console.error(pr.error);

        setContracts(c.data ?? []);
        setPurchaseOrder(po.data ?? []);
        setRequest(pr.data ?? []);
        setProcurements(pr.data ?? []);
      } finally {
        setLoading(false); // runs even on an early return or an error
      }
    }
    load();
  }, []);

  if (loading) return <PageLoading />;

  const list = [
    { id: 1, content: <ActiveProjects contracts={contracts} /> },
    { id: 2, content: <ActivePOs purchaseOrder={purchaseOrder} /> },
    { id: 3, content: <ProcurementsTab request={request} /> },
    { id: 4, content: <ProcurementAmount request={request} /> },
  ];

  const PObyMonth = purchaseOrder
    .filter((po) => po.status !== "cancelled" && po.status !== "draft")
    .reduce<Record<string, number>>((acc, po) => {
      const key = po.order_date.slice(0, 7); // "2026-09"
      acc[key] = (acc[key] ?? 0) + Number(po.total_amount ?? 0);
      return acc;
    }, {});

  const POdata = Object.keys(PObyMonth)
    .sort()
    .map((key) => ({
      month: new Date(key + "-01").toLocaleString("en", { month: "short" }),
      amount: PObyMonth[key],
    }));

  const ProcurementbyMonth = request
    .filter((p) => p.status !== "rejected")
    .reduce<Record<string, number>>((acc, p) => {
      const key = p.created_at.slice(0, 7);
      acc[key] =
        (acc[key] ?? 0) + Number(p.quoted_amount ?? p.estimated_cost ?? 0);
      return acc;
    }, {});

  const ProcData = Object.keys(ProcurementbyMonth)
    .sort()
    .map((key) => ({
      month: new Date(key + "-01").toLocaleString("en", {
        month: "short",
        timeZone: "UTC",
      }),
      amount: ProcurementbyMonth[key],
    }));

  const charts = [
    {
      id: 1,
      content: <POChart data={POdata} />,
    },
    {
      id: 2,
      content: <ProcurementChart data={ProcData} />,
    },
  ];

  return (
    <div className="w-full grid grid-cols-4 gap-2">
      <div className="col-span-3 mb-5 gap-2 flex flex-col">
        <p className="text-3xl font-bold">
          Good day! {contractor?.contractor_name}{" "}
        </p>
        <p className="text-sm">
          Here&apos;s what&apos;s currently happening across your projects
          today.
        </p>
      </div>
      <div className="grid grid-cols-2 col-span-4 lg:grid-cols-4 w-full gap-2 text-sm text-(--forest-deep)">
        {list.map((l) => {
          return (
            <div key={l.id} className="flex flex-col ">
              {l.content}
            </div>
          );
        })}
      </div>

      {charts.map((c) => {
        return (
          <div
            key={c.id}
            className="col-span-2 w-full rounded border border-[#162222]/20 p-4">
            {c.content}
          </div>
        );
      })}
      <div className="col-span-4">
        <ProcurementTable procurements={procurements} />
      </div>
    </div>
  );
}

function ActiveProjects({ contracts }: { contracts: ContractRow[] }) {
  return (
    <div className="p-2 border border-[#162222]/20 rounded grid grid-rows-3 gap-4">
      <div className="text-sm">
        <p>ACTIVE CONTRACTS</p>
      </div>
      <div className="font-bold text-xl">
        {contracts.filter((c) => c.status === "active").length}
      </div>
      <div>
        Across{" "}
        {
          new Set(
            contracts
              .filter((c) => c.status === "active" && c.developer_table)
              .map((c) => c.developer_table!.developer_name),
          ).size
        }{" "}
        developers.
      </div>
    </div>
  );
}

function ActivePOs({ purchaseOrder }: { purchaseOrder: PORow[] }) {
  const totalAmount = purchaseOrder
    .filter((po) => !["draft", "cancelled", "completed"].includes(po.status))
    .reduce((sum, po) => sum + Number(po.total_amount ?? 0), 0);

  const formatted = totalAmount.toLocaleString("en-PH", {
    style: "currency",
    currency: "PHP",
  });

  return (
    <div className="p-2 border border-[#162222]/20 rounded grid grid-rows-3 gap-4">
      <div className="text-sm">
        <p>PURCHASE ORDERS</p>
      </div>
      <div className="font-bold text-xl">
        {purchaseOrder.filter((p) => p.title).length}
      </div>
      <div className="flex">{formatted} total committed.</div>
    </div>
  );
}

function ProcurementsTab({ request }: { request: ProcurementRow[] }) {
  const needsReview = request.filter(
    (r) => r.status === "requested" || r.status === "quoted",
  ).length;

  return (
    <div className="p-2 border border-[#162222]/20 rounded grid grid-rows-3 gap-4">
      <div className="text-sm">
        <p>PROCUREMENTS</p>
      </div>
      <div className="font-bold text-xl">
        {request.filter((r) => r.title).length}
      </div>
      <div className="flex">{needsReview} needs your review.</div>
    </div>
  );
}

function ProcurementAmount({ request }: { request: ProcurementRow[] }) {
  const totalAmount = request
    .filter((p) => p.status === "requested")
    .reduce((sum, p) => sum + Number(p.estimated_cost ?? 0), 0);

  const formatted = totalAmount.toLocaleString("en-PH", {
    style: "currency",
    currency: "PHP",
  });
  return (
    <div className="p-2 border border-[#162222]/20 rounded grid grid-rows-3 gap-4">
      <div className="text-sm">
        <p>OVERALL PROCUREMENT AMOUNT</p>
      </div>
      <div className="font-bold text-xl">{formatted}</div>
      <div className="flex">
        {new Set(request.filter((r) => r.status === "requested")).size} needs
        your priority.
      </div>
    </div>
  );
}

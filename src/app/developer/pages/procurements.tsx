"use client";

import { createClient } from "@/src/lib/supabase/client";
import { useEffect, useState } from "react";

import {
  awaitingStatus,
  counterpartName,
  counterpartSelect,
  ownerColumn,
  ProcurementRow,
} from "@/src/lib/getData";
import PageLoading from "@/src/components/page-loading";
import { useAccount } from "@/src/components/app-shell";

const supabase = createClient();

// statuses from procurement_requests (same order as the pipeline)
const STATUSES = [
  "requested",
  "quoted",
  "approved",
  "converted_to_po",
  "rejected",
] as const;

const statusLabel = (s: string) => s.replace(/_/g, " ");

const peso = (n: number | null) =>
  n == null
    ? "-"
    : n.toLocaleString("en-PH", { style: "currency", currency: "PHP" });

// ---------- page ----------

export default function Procurements() {
  const account = useAccount();
  const [procurements, setProcurements] = useState<ProcurementRow[]>([]);
  const [loading, setLoading] = useState(true);

  // ONE fetch for the whole tab; the cards and the table share it
  useEffect(() => {
    if (!account) return;
    async function load() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        const { data } = await supabase
          .from("procurement_requests")
          .select(
            `request_id, request_number, title, category, status, estimated_cost, quoted_amount, needed_by, updated_at, ${counterpartSelect(account!.role)}`,
          )
          .eq(ownerColumn(account!.role), account!.id)
          .order("created_at", { ascending: false })
          .returns<ProcurementRow[]>();

        setProcurements(data ?? []);
      } finally {
        setLoading(false); // runs even on an early return or an error
      }
    }
    load();
  }, [account]);

  if (loading) return <PageLoading />;

  // ---- numbers derived from the list (no separate counts state) ----
  const total = procurements.length;
  const awaiting = procurements.filter(
    (r) => r.status === awaitingStatus(account!.role),
  ).length;

  const now = new Date();
  const awarded = procurements
    .filter(
      (p) =>
        (p.status === "approved" || p.status === "converted_to_po") &&
        p.updated_at &&
        new Date(p.updated_at).getMonth() === now.getMonth() &&
        new Date(p.updated_at).getFullYear() === now.getFullYear(),
    )
    .reduce(
      (sum, p) => sum + Number(p.quoted_amount ?? p.estimated_cost ?? 0),
      0,
    );

  const list = [
    { label: "TOTAL PROCUREMENTS", num: total },
    { label: "AWAITING ACTION", num: awaiting },
    { label: "AWARDED THIS MONTH", num: peso(awarded) },
  ];

  return (
    <div className="grid w-full grid-cols-4 gap-2">
      <div className="col-span-3 mb-5 flex flex-col gap-2">
        <p className="text-3xl font-bold">Procurements</p>
        <p className="text-sm">
          Manage bid requests, compare vendors, and award work.
        </p>
      </div>

      <div className="col-span-4 grid w-full grid-cols-2 gap-2 text-sm text-(--forest-deep) lg:grid-cols-3">
        {list.map((l) => (
          <div
            key={l.label}
            className="grid grid-rows-2 gap-4 rounded border border-[#162222]/20 p-2">
            <p className="text-xs">{l.label}</p>
            <p className="text-xl font-bold">{l.num}</p>
          </div>
        ))}
      </div>

      <div className="col-span-4">
        <ProcurementTable procurements={procurements} />
      </div>
    </div>
  );
}

// ---------- table ----------

import type { Role } from "@/src/components/app-shell";

const getColumns = (
  role: Role,
): {
  header: string;
  render: (p: ProcurementRow) => React.ReactNode;
}[] => [
  {
    header: "Request",
    render: (p) => (
      <>
        <div className="text-sm">{p.title}</div>
        <div className="text-xs opacity-60">{counterpartName(p, role)}</div>
      </>
    ),
  },
  { header: "Category", render: (p) => p.category ?? "-" },
  {
    header: "Status",
    render: (p) => (
      <span className="rounded bg-black/5 px-2 py-0.5 text-xs capitalize">
        {statusLabel(p.status)}
      </span>
    ),
  },
  { header: "Budget", render: (p) => peso(p.estimated_cost) },
  { header: "Quoted", render: (p) => peso(p.quoted_amount) },
  {
    header: "Needed by",
    render: (p) =>
      p.needed_by
        ? new Date(p.needed_by).toLocaleDateString("en-PH", {
            month: "short",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC",
          })
        : "-",
  },
];

export function ProcurementTable({
  procurements,
}: {
  procurements: ProcurementRow[];
}) {
  // start on "requested" because the heading says "Needs your attention!"
  // change to "all" if you'd rather show everything first
  const account = useAccount();
  const columns = getColumns(account!.role);
  const [filter, setFilter] = useState<string>("all");

  const pills = [
    { key: "all", label: "All", count: procurements.length },
    ...STATUSES.map((s) => ({
      key: s,
      label: statusLabel(s),
      count: procurements.filter((p) => p.status === s).length,
    })),
  ];

  const visible =
    filter === "all"
      ? procurements
      : procurements.filter((p) => p.status === filter);

  return (
    <div className="flex flex-col gap-2 rounded border border-[#162222]/20 p-4">
      <div className="flex flex-col gap-2">
        <p className="text-xl">Needs your attention!</p>
        <p className="text-xs">Keep your procurements moving with this table</p>
      </div>

      <div className="flex flex-wrap gap-2">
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

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm gap-2 ">
          <thead>
            <tr className="border-b text-xs uppercase">
              {columns.map((c) => (
                <th key={c.header} className="p-2 font-medium">
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="p-4 text-center opacity-60">
                  Nothing here.
                </td>
              </tr>
            ) : (
              visible.map((p) => (
                <tr
                  key={p.request_id}
                  className="border-b last:border-0 hover:bg-(--muted) ">
                  {columns.map((c) => (
                    <td key={c.header} className="p-2 align-top ">
                      {c.render(p)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function OverviewProcurementTable({
  procurements,
}: {
  procurements: ProcurementRow[];
}) {
  // start on "requested" because the heading says "Needs your attention!"
  // change to "all" if you'd rather show everything first
  const account = useAccount();
  const columns = getColumns(account!.role);
  const [filter, setFilter] = useState<string>("requested");

  const pills = [
    { key: "all", label: "All", count: procurements.length },
    ...STATUSES.map((s) => ({
      key: s,
      label: statusLabel(s),
      count: procurements.filter((p) => p.status === s).length,
    })),
  ];

  const visible =
    filter === "all"
      ? procurements
      : procurements.filter(
          (p) => p.status === "requested" || p.status === "quoted",
        );

  return (
    <div className="flex flex-col gap-2 rounded border border-[#162222]/20 p-4">
      <div className="flex flex-col gap-2">
        <p className="text-xl">Needs your attention!</p>
        <p className="text-xs">Keep your procurements moving with this table</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm gap-2 ">
          <thead>
            <tr className="border-b text-xs uppercase">
              {columns.map((c) => (
                <th key={c.header} className="p-2 font-medium">
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="p-4 text-center opacity-60">
                  Nothing here.
                </td>
              </tr>
            ) : (
              visible.map((p, i) => (
                <tr
                  key={p.request_id}
                  className={` ${i % 2 !== 1 && "bg-(--forest)/20"} hover:bg-(--muted)/20`}>
                  {columns.map((c) => (
                    <td key={c.header} className="p-2 align-top ">
                      {c.render(p)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

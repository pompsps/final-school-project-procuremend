"use client";

import { createClient } from "@/src/lib/supabase/client";
import { useEffect, useState } from "react";

import { useAccount, type Role } from "@/src/components/app-shell";
import { ProcurementCard } from "@/src/components/procurement-card";
import {
  ProcurementRow,
  counterpartName,
  counterpartSelect,
  awaitingStatus,
} from "@/src/lib/getData";
import PageLoading from "@/src/components/page-loading";

const supabase = createClient();

const STATUSES = ["open", "awarded", "cancelled"] as const;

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
  // store the request_id, NOT the array index (the index changes when a filter is on)
  const [activeProcurement, setActiveProcurement] = useState<number | null>(
    null,
  );

  useEffect(() => {
    if (!account) return;
    const role = account.role;

    async function load() {
      try {
        const { data, error } = await supabase
          .from("procurement_requests")
          .select(
            `request_id, request_number, title, category, status, estimated_cost, description, quoted_amount, needed_by, updated_at, ${counterpartSelect(role)}`,
          )
          .order("created_at", { ascending: false })
          .returns<ProcurementRow[]>();

        if (error) console.error(error);
        setProcurements(data ?? []);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [account]);

  if (loading || !account) return <PageLoading />;

  // ---- numbers derived from the list ----
  const total = procurements.length;
  const awaiting = procurements.filter(
    (r) => r.status === awaitingStatus(account.role),
  ).length;

  const now = new Date();
  const awarded = procurements
    .filter(
      (p) =>
        p.status === "awarded" &&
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
    // The page fills the height of <main>. Header and cards keep their size (shrink-0);
    // the two panels below share whatever height is left and scroll inside themselves.
    <div className="flex h-full min-h-0 w-full flex-col gap-2">
      <div className="mb-3 flex shrink-0 flex-col gap-2">
        <p className="text-3xl font-bold">Procurements</p>
        <p className="text-sm">
          Manage bid requests, compare vendors, and award work.
        </p>
      </div>

      <div className="grid w-full shrink-0 grid-cols-2 gap-2 text-sm text-(--forest-deep) lg:grid-cols-3">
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
        <div className="col-span-4 min-h-0">
          <ProcurementTable
            procurements={procurements}
            activeProcurement={activeProcurement}
            setActiveProcurement={setActiveProcurement}
          />
        </div>
        <div className="col-span-8 min-h-0 overflow-y-auto">
          <ProcurementCard
            procurements={procurements}
            activeProcurement={activeProcurement}
          />
        </div>
      </div>
    </div>
  );
}

// ---------- list of open requests (left panel) ----------

export function ProcurementTable({
  procurements,
  activeProcurement,
  setActiveProcurement,
}: {
  procurements: ProcurementRow[];
  activeProcurement: number | null;
  setActiveProcurement: (id: number) => void;
}) {
  const account = useAccount();
  const [filter, setFilter] = useState<string>("all");

  if (!account) return null;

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
    // h-full + min-h-0 keep the panel inside its grid cell; only the list scrolls
    <div className="flex flex-1 h-full min-h-0 flex-col gap-5 rounded border border-[#162222]/20 p-4">
      <div className="flex shrink-0 flex-col gap-2">
        <p className="text-xl">Open for BIDDINGS!</p>
        <p className="text-xs">Navigate and find your next job order!</p>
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

      {/* flex-1 + min-h-0 + overflow-y-auto is what makes this scroll */}
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto">
        {visible.length === 0 ? (
          <div className="p-4 text-center opacity-60">Nothing here.</div>
        ) : (
          visible.map((p) => (
            <button
              key={p.request_id}
              type="button"
              onClick={() => setActiveProcurement(p.request_id)}
              className={`relative flex min-h-60 w-full shrink-0 flex-col gap-2 rounded-xl border p-2 text-left transition-colors hover:bg-(--muted)/20 ${
                activeProcurement === p.request_id
                  ? "border-[#2E7D52] bg-[#2E7D52]/5"
                  : "border-[#162222]/30"
              }`}>
              {/* pr-24 leaves room for the status badge in the corner */}
              <div className="min-w-0 pr-24">
                <div className="text-lg">{p.title}</div>
                <div className="text-xs opacity-60">
                  {counterpartName(p, account.role)}
                </div>
              </div>

              <div className="flex flex-col gap-2 rounded border border-[#162222]/20 p-2">
                <span className="text-sm">Description:</span>
                <span className="line-clamp-3 text-sm opacity-80">
                  {p.description}
                </span>
              </div>

              <div className="flex gap-2 text-sm">
                <span className="opacity-60">Budget:</span>
                <span>{peso(p.estimated_cost)}</span>
              </div>

              <span className="absolute right-0 top-0 m-2 rounded bg-black/5 px-2 py-0.5 text-xs capitalize">
                {statusLabel(p.status)}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

// ---------- overview table (unchanged) ----------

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

export function OverviewProcurementTable({
  procurements,
}: {
  procurements: ProcurementRow[];
}) {
  const account = useAccount();
  const [filter] = useState<string>("requested");

  if (!account) return null;
  const columns = getColumns(account.role);

  const visible =
    filter === "all"
      ? procurements
      : procurements.filter((p) => p.status === "awarded");

  return (
    <div className="flex h-full flex-col gap-2 rounded border border-[#162222]/20 p-4">
      <div className="flex flex-col gap-2">
        <p className="text-xl">Needs your attention!</p>
        <p className="text-xs">Keep your procurements moving with this table</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full gap-2 text-left text-sm">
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
                  className={`${i % 2 !== 1 && "bg-(--forest)/10"} hover:bg-(--muted)/30`}>
                  {columns.map((c) => (
                    <td key={c.header} className="p-2 align-top">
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

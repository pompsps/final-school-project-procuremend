"use client";

import { createClient } from "@/src/lib/supabase/client";
import { useState, useEffect } from "react";

import { ProcurementRow } from "@/src/lib/getData";

export function Procurements() {
  const supabase = createClient();
  const [procurements, setProcurements] = useState<ProcurementRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      // find the contractor row for this login
      const { data: profile } = await supabase
        .from("contractor_table")
        .select("contractor_id")
        .eq("auth_user_id", user.id)
        .maybeSingle();
      if (!profile) return;

      const { data } = await supabase
        .from("procurement_requests")
        .select(
          "request_id, request_number, title, category, status, estimated_cost, quoted_amount, needed_by, developer_table(developer_name)",
        )
        .eq("contractor_id", profile.contractor_id)
        .order("created_at", { ascending: false })
        .returns<ProcurementRow[]>();

      setProcurements(data ?? []);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      Procurement!
      <div></div>
    </div>
  );
}

export function ProcurementOverview() {
  const supabase = createClient();
  const [procurements, setProcurements] = useState<ProcurementRow[]>([]);
  const [loading, setLoading] = useState(true);

  const peso = (n: number | null) =>
    n == null
      ? "-"
      : n.toLocaleString("en-PH", { style: "currency", currency: "PHP" });

  const columns: {
    header: string;
    render: (p: ProcurementRow) => React.ReactNode;
  }[] = [
    {
      header: "Request",
      render: (p) => (
        <>
          <div className="text-sm">{p.title}</div>
          <div className="text-xs opacity-60">
            {p.developer_table?.developer_name}
          </div>
        </>
      ),
    },
    { header: "Category", render: (p) => p.category ?? "-" },
    {
      header: "Status",
      render: (p) => {
        return (
          <span className="rounded bg-black/5 px-2 py-0.5 text-xs capitalize">
            {p.status.replace(/_/g, " ")}
          </span>
        );
      },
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
            })
          : "-",
    },
  ];

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      // find the contractor row for this login
      const { data: profile } = await supabase
        .from("contractor_table")
        .select("contractor_id")
        .eq("auth_user_id", user.id)
        .maybeSingle();
      if (!profile) return;

      const { data } = await supabase
        .from("procurement_requests")
        .select(
          "request_id, request_number, title, category, status, estimated_cost, quoted_amount, needed_by, developer_table(developer_name)",
        )
        .eq("contractor_id", profile.contractor_id)
        .order("created_at", { ascending: false })
        .returns<ProcurementRow[]>();

      setProcurements(data ?? []);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <p>Loading...</p>;

  const tableHeaders = [
    {
      header: "PROCUREMENT",
    },
    {
      header: "PROJECT",
    },
    {
      header: "DUE DATE",
    },
    {
      header: "EST. VALUE",
    },
    {
      header: "STATUS",
    },
  ];

  return (
    <div className="rounded border border-[#162222]/20 p-4 gap-2 flex flex-col">
      <div className="gap-2 flex flex-col">
        <p className="text-xl">Needs your attention!</p>
        <p className="text-xs">Keep your procurements moving with this table</p>
      </div>
      <div className="overflow-x-auto ">
        <table className="w-full text-left text-sm">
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
            {procurements.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="p-4 text-center opacity-60">
                  Nothing needs your attention.
                </td>
              </tr>
            ) : (
              procurements
                .filter(
                  (proc) =>
                    proc.status !== "approved" &&
                    proc.status !== "converted_to_po" &&
                    proc.status !== "rejected",
                )
                .map((p) => (
                  <tr key={p.request_id} className="border-b last:border-0">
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

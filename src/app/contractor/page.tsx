"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/src/lib/supabase/client";

import Overview from "./pages/overview";
import Procurements from "./pages/procurements";
import { ProjectStatus } from "./pages/project-status";
import { PurchaseOrders } from "./pages/purchaseorder";
import Sidebar from "@/src/components/sidebar";
import PageLoading from "@/src/components/page-loading";
import Loading from "./loading";

type Contractor = {
  contractor_id: number;
  contractor_username: string;
  contractor_name: string;
};

export default function ContractorPage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [contractor, setContractor] = useState<Contractor | null>(null);

  const [page, setPage] = useState(1);
  const [titlePage, setTitlePage] = useState<string | undefined>();

  const PAGES = [
    { id: 1, component: <Overview />, title: "Overview" },
    {
      id: 2,
      component: <Procurements />,
      title: "Procurements",
    },
    {
      id: 3,
      component: <PurchaseOrders />,
      title: "Purchase Orders",
    },
    {
      id: 4,
      component: <ProjectStatus />,
      title: "Project Status",
    },
  ];

  useEffect(() => {
    async function check() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return router.replace("/login");

      const { data } = await supabase
        .from("contractor_table")
        .select("*")
        .eq("auth_user_id", user.id)
        .maybeSingle();

      if (!data) return router.replace("/login"); // not a contractor
      setContractor(data);
      setLoading(false);
    }
    check();
  }, [router]);

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  if (loading) return <Loading />;

  return (
    <div className="flex h-dvh w-full">
      <Sidebar setPage={setPage} />
      <div className="min-w-0 w-full">
        <div className="p-5 px-20 h-full overflow-auto">
          {PAGES.map((p, i) => (
            <div key={p.id}>
              {i < PAGES.length && (
                <div className="m-5">{page === p.id && p.component}</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

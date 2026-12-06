"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { createClient } from "../lib/supabase/client";
import {
  Squares2X2Icon,
  Square3Stack3DIcon,
  DocumentMagnifyingGlassIcon,
  ChartBarIcon,
  UserIcon,
} from "@heroicons/react/16/solid";

type Account = {
  role: "developer" | "contractor";
  name: string;
  username: string;
  email: string;
};

const navSelect = [
  {
    page: 1,
    icon: <Squares2X2Icon />,
    label: "Overview",
    desc: "Everything you'll need",
  },
  {
    page: 2,
    icon: <Square3Stack3DIcon />,
    label: "Procurements",
    desc: "Contracts that are still on-going.",
  },
  {
    page: 3,
    icon: <DocumentMagnifyingGlassIcon />,
    label: "Purchase Orders",
    desc: "Look for contractors to hire!",
  },
  {
    page: 4,
    icon: <ChartBarIcon />,
    label: "Project Status",
    desc: "Quotation of possible materials needed.",
  },
  {
    page: 5,
    icon: <UserIcon />,
    label: "Profile",
    desc: "Contractors Profile.",
  },
];
const supabase = createClient();
export default function Navbar({ setPage }: { setPage: any }) {
  const [account, setAccount] = useState<Account | null>(null);
  const router = useRouter();
  const [activePage, setActivePage] = useState(1);

  useEffect(() => {
    async function loadAccount() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: contractor } = await supabase
        .from("contractor_table")
        .select("contractor_name, contractor_username")
        .eq("auth_user_id", user.id)
        .maybeSingle();

      if (contractor) {
        setAccount({
          role: "contractor",
          name: contractor.contractor_name ?? "Contractor",
          username: contractor.contractor_username,
          email: user.email ?? "",
        });
        return;
      }

      const { data: developer } = await supabase
        .from("developer_table")
        .select("developer_name, developer_username")
        .eq("auth_user_id", user.id)
        .maybeSingle();

      if (developer) {
        setAccount({
          role: "developer",
          name: developer.developer_name ?? "Developer",
          username: developer.developer_username,
          email: user.email ?? "",
        });
      }
    }
    loadAccount();
  }, []);

  const roleLabel = account?.role === "developer" ? "Developer" : "Contractor";
  const initials = (account?.name ?? "?")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  async function handleLogout() {
    await supabase.auth.signOut();

    router.push("/login");
    router.refresh();
    window.location.href = "/login";
  }

  return (
    <div className="w-80 bg-foreground h-full p-5 gap-5 flex flex-col justify-between">
      <p className="font-display text-2xl text-white">Procuremend.</p>
      <div className="my-3 flex items-center gap-3 rounded border border-white/15 p-3 min-w-0">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-(--canvas) font-semibold text-foreground ">
          {account ? account.name.charAt(0).toUpperCase() : ""}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-(--canvas)">
            {account?.name ?? "Loading..."}
          </p>
          <p className="text-xs text-(--muted)">
            {account ? `${roleLabel} workspace` : ""}
          </p>
        </div>
      </div>
      <aside className=" gap-2 flex flex-col h-full text-(--line)">
        <p className="text-xs text-(--muted)">Workspace</p>
        {navSelect.map((m) => {
          return (
            <div
              className={`hover:bg-[#2c6446] transition-all py-3 px-4 rounded ${activePage === m.page ? "bg-[#2E7D52] text-(--canvas)" : "text-(--muted)"} flex items-center gap-2`}
              key={m.page}
              onClick={() => {
                setActivePage(m.page);
                setPage(m.page);
              }}>
              <div className="w-4">{m.icon}</div>
              <p className="text-sm">{m.label}</p>
            </div>
          );
        })}
      </aside>
      <div className="mt-auto border-t border-white/15 pt-4">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e8cfb0] text-xs font-semibold text-foreground">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm text-(--canvas)">
              {account?.username ?? ""}
            </p>
            <p className="truncate text-xs text-(--muted)">
              {account?.email ?? ""}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full rounded bg-red-400 p-2 text-sm text-white">
          Logout
        </button>
      </div>
    </div>
  );
}

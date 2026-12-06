"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "../lib/supabase/client";
import {
  Squares2X2Icon,
  Square3Stack3DIcon,
  DocumentMagnifyingGlassIcon,
  ChartBarIcon,
  UserIcon,
} from "@heroicons/react/16/solid";

const navSelect = [
  {
    page: 1,
    icon: <Squares2X2Icon />,
    label: "Overview",
    desc: "Everything you'll need",
    href: "/contractor",
  },
  {
    page: 2,
    icon: <Square3Stack3DIcon />,
    label: "Procurements",
    desc: "Contracts that are still on-going.",
    href: "/contractor/Procurements",
  },
  {
    page: 3,
    icon: <DocumentMagnifyingGlassIcon />,
    label: "Purchase Orders",
    desc: "Look for contractors to hire!",
    href: "/contractor/PurchaseOrders",
  },
  {
    page: 4,
    icon: <ChartBarIcon />,
    label: "Project Status",
    desc: "Quotation of possible materials needed.",
    href: "/contractor/ProjectStatus",
  },
  {
    page: 5,
    icon: <UserIcon />,
    label: "Profile",
    desc: "Contractors Profile.",
    href: "./pages/profile",
  },
];
export default function Navbar({ setPage }: { setPage: any }) {
  const router = useRouter();
  const supabase = createClient();
  const [activePage, setActivePage] = useState(1);

  async function handleLogout() {
    await supabase.auth.signOut();

    router.push("/login");
    router.refresh();
    window.location.href = "/login";
  }

  return (
    <div className="w-80 bg-foreground h-full p-5 gap-10 flex flex-col justify-between">
      <aside className=" gap-2 flex flex-col h-full text-(--line)">
        <p className="text-xs text-(--muted)">Workspace</p>
        {navSelect.map((m) => {
          return (
            <div
              className={`hover:bg-[#2c6446] transition-all  py-3 px-4 rounded ${activePage === m.page ? "bg-[#2E7D52] text-(--canvas)" : "text-(--muted)"} flex items-center gap-2`}
              key={m.page}
              onClick={() => {
                setActivePage(m.page);
                setPage(m.page);
              }}>
              <div className="w-4">{m.icon}</div>
              <p className="text-xs">{m.label}</p>
            </div>
          );
        })}
        <button onClick={handleLogout} className="bg-red-400 rounded p-2">
          Logout
        </button>
      </aside>
    </div>
  );
}

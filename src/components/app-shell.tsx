"use client";

// src/components/app-shell.tsx
// One sidebar + content area for BOTH contractor and developer accounts.
// It looks up who is logged in, guards the role, and shares the account with pages.

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/src/lib/supabase/client";
import PageLoading from "@/src/components/page-loading";
import {
  Squares2X2Icon,
  Square3Stack3DIcon,
  DocumentMagnifyingGlassIcon,
  ChartBarIcon,
  UserIcon,
} from "@heroicons/react/16/solid";

const supabase = createClient();

// ---------- account (shared with every page via useAccount()) ----------

export type Role = "contractor" | "developer";

export type Account = {
  role: Role;
  id: number; // contractor_id or developer_id, depending on role
  name: string;
  username: string;
  email: string;
};

const AccountContext = createContext<Account | null>(null);

/** Use inside any page rendered by the shell: const account = useAccount(); */
export function useAccount() {
  return useContext(AccountContext);
}

async function loadAccount(): Promise<Account | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: contractor } = await supabase
    .from("contractor_table")
    .select("contractor_id, contractor_name, contractor_username")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (contractor) {
    return {
      role: "contractor",
      id: contractor.contractor_id,
      name: contractor.contractor_name ?? "Contractor",
      username: contractor.contractor_username,
      email: user.email ?? "",
    };
  }

  const { data: developer } = await supabase
    .from("developer_table")
    .select("developer_id, developer_name, developer_username")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (developer) {
    return {
      role: "developer",
      id: developer.developer_id,
      name: developer.developer_name ?? "Developer",
      username: developer.developer_username,
      email: user.email ?? "",
    };
  }

  return null;
}

// ---------- the one navigation list both roles use ----------

const NAV = [
  { id: "overview", label: "Overview", icon: Squares2X2Icon },
  { id: "procurements", label: "Procurements", icon: Square3Stack3DIcon },
  {
    id: "purchase-orders",
    label: "Purchase orders",
    icon: DocumentMagnifyingGlassIcon,
  },
  { id: "contracts", label: "Contracts", icon: ChartBarIcon },
  { id: "profile", label: "Profile", icon: UserIcon },
];

// ---------- the shell ----------

export default function AppShell({
  requiredRole,
  pages,
  defaultPage = "overview",
}: {
  requiredRole: Role;
  /** keys match the NAV ids above */
  pages: Record<string, React.ReactNode>;
  defaultPage?: string;
}) {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [checking, setChecking] = useState(true);
  const [page, setPage] = useState(defaultPage);

  useEffect(() => {
    let cancelled = false;

    loadAccount().then((acc) => {
      if (cancelled) return;

      if (!acc) {
        router.replace("/login"); // not logged in, or no profile row
        return;
      }
      if (acc.role !== requiredRole) {
        router.replace(`/${acc.role}`); // logged in, but on the other role's area
        return;
      }
      setAccount(acc);
      setChecking(false);
    });

    return () => {
      cancelled = true;
    };
  }, [requiredRole, router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
    window.location.href = "/login";
  }

  const initials = (account?.name ?? "")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex h-dvh">
      <aside className="flex w-72 shrink-0 flex-col gap-6 bg-foreground p-5 text-(--line)">
        {/* workspace card */}
        <div className="flex items-center gap-3 rounded border border-white/15 p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-(--canvas) font-semibold text-foreground">
            {account ? account.name.charAt(0).toUpperCase() : ""}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-(--canvas)">
              {account?.name ?? "Loading..."}
            </p>
            <p className="text-xs capitalize text-(--muted)">
              {account ? `${account.role} workspace` : ""}
            </p>
          </div>
        </div>

        {/* navigation */}
        <nav aria-label="Workspace" className="flex flex-1 flex-col gap-1">
          <p className="mb-1 text-xs uppercase text-(--muted)">Workspace</p>
          {NAV.map(({ id, label, icon: Icon }) => {
            const active = page === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => setPage(id)}
                className={`flex items-center gap-3 rounded px-4 py-3 text-left transition-colors hover:bg-[#2c6446] ${
                  active ? "bg-[#2E7D52] text-(--canvas)" : "text-(--muted)"
                }`}>
                <Icon className="h-4 w-4 shrink-0" />
                <span className="text-xs">{label}</span>
              </button>
            );
          })}
        </nav>

        {/* user card */}
        <div className="border-t border-white/15 pt-4">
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
            type="button"
            onClick={handleLogout}
            className="w-full rounded bg-red-400 p-2 text-sm">
            Logout
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto p-5">
        {checking || !account ? (
          <PageLoading />
        ) : (
          <AccountContext.Provider value={account}>
            {pages[page] ?? <p className="text-sm">Page not found.</p>}
          </AccountContext.Provider>
        )}
      </main>
    </div>
  );
}

// {NAV.map(({ id, label, icon: Icon }) => {
//             const active = page === id;
//             return (
//               <button
//                 key={id}
//                 type="button"
//                 aria-current={active ? "page" : undefined}
//                 onClick={() => setPage(id)}
//                 className={`flex items-center gap-3 rounded px-4 py-3 text-left transition-colors hover:bg-[#2c6446] ${
//                   active ? "bg-[#2E7D52] text-(--canvas)" : "text-(--muted)"
//                 }`}>
//                 <Icon className="h-4 w-4 shrink-0" />
//                 <span className="text-xs">{label}</span>
//               </button>
//             );
//           })}

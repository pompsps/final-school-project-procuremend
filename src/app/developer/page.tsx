"use client";

import AppShell from "@/src/components/app-shell";
import Overview from "./pages/overview";
import Procurements from "./pages/procurements";
// import { ProjectStatus } from "./pages/project-status";
import { PurchaseOrders } from "./pages/purchaseorder";
import { Contracts } from "../contractor/pages/contracts";

export default function DeveloperPage() {
  return (
    <AppShell
      requiredRole="developer"
      pages={{
        overview: <Overview />,
        procurements: <Procurements />,
        "purchase-orders": <PurchaseOrders />,
        contracts: <Contracts />,
        // profile: <Profile />,
      }}
    />
  );
}

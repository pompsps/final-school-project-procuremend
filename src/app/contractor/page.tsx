"use client";

import AppShell from "@/src/components/app-shell";
import Overview from "./pages/overview";
import Procurements from "./pages/procurements";

import { PurchaseOrders } from "./pages/purchaseorder";
import { Contracts } from "./pages/contracts";

export default function ContractorPage() {
  return (
    <AppShell
      requiredRole="contractor"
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

// src/lib/getData.ts
import type { Role } from "@/src/components/app-shell";

export type ContractorRow = {
  contractor_id: number;
  contractor_name: string;
};

export type DeveloperRow = {
  developer_id: number;
  developer_name: string;
};

// The "other side" of a record. A contractor's query joins developer_table,
// a developer's query joins contractor_table, so both are optional.
type Counterparty = {
  developer_table?: { developer_name: string } | null;
  contractor_table?: { contractor_name: string } | null;
};

export type ProgressLog = {
  log_id: number;
  stage: string;
  note: string | null;
  changed_at: string;
};

export type ContractRow = Counterparty & {
  contract_id: number;
  title: string;
  description: string | null;
  status: string;
  due_date: string | null;
  progress_stage: string | null;
  progress_updated_at: string | null;
  contract_progress_log?: ProgressLog[];
  purchase_orders?: PORow[];
};

export type POItem = {
  item_id: number;
  item_description: string;
  unit: string | null;
  quantity: number;
  unit_price: number;
  quantity_received: number;
  line_total: number;
};

export type PORow = Counterparty & {
  po_id: number;
  po_number: string;
  title: string;
  description: string;
  status: string;
  order_date: string | null; // dates arrive as "2026-09-30" strings
  expected_delivery_date: string | null;
  notes: string | null;
  total_amount: number;
  purchase_order_items?: POItem[];
  contracts?: ContractRow[];
};

export type ProcurementRow = Counterparty & {
  request_id: number;
  request_number: string;
  title: string;
  category: string | null;
  description: string;
  status: string;
  estimated_cost: number | null;
  quoted_amount: number | null;
  needed_by: string | null;
  created_at: string;
  updated_at: string | null;
};

export type QuotationRow = {
  quotation_id: number;
  quotation_number: string;
  total_amount: number;
  valid_until: string;
  notes: string;
  status: string;
  created_at: string | null;
  updated_at: string | null;
  quotation_items: QuotationItems[];
};
export type QuotationItems = {
  item_id: number;
  item_description: string | null;
  unit: string | null;
  quantity: number;
  unit_price: number;
  line_total: number | null;
};
// ---------- role helpers ----------

/** Which column ties a row to the logged-in account. */
export const ownerColumn = (role: Role) =>
  role === "developer" ? "developer_id" : "contractor_id";

/** The join to put inside .select(...) so you get the other side's name. */
export const counterpartSelect = (role: Role) =>
  role === "developer"
    ? "contractor_table(contractor_name)"
    : "developer_table(developer_name)";

/** Name of the other party on a row, whichever role is viewing it. */
export function counterpartName(row: Counterparty, role: Role) {
  return role === "developer"
    ? (row.contractor_table?.contractor_name ?? "-")
    : (row.developer_table?.developer_name ?? "-");
}

/** Column heading for the other party: "Developer" or "Contractor". */
export const counterpartLabel = (role: Role) =>
  role === "developer" ? "Contractor" : "Developer";

/** The procurement status that is waiting on THIS role to act. */
export const awaitingStatus = (role: Role) =>
  role === "developer" ? "closed" : "open";

export type ContractorRow = {
  contractor_id: number;
  contractor_name: string;
};

export type DeveloperRow = {
  developer_id: number;
  developer_name: string;
};

export type ContractRow = {
  contract_id: number;
  title: string;
  status: string;
  due_date: string | null;
  developer_table: { developer_name: string } | null;
};

export type PORow = {
  po_id: number;
  po_number: string;
  title: string;
  description: string;
  status: string;
  order_date: string;
  expected_delivery_date: number;
  notes: string;
  total_amount: number;
  purchase_order_items: POItem[];
  developer_table: { developer_name: string } | null;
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

export type ProcurementRow = {
  request_id: number;
  request_number: string;
  title: string;
  category: string;
  status: string;
  estimated_cost: number;
  created_at: string;
  updated_at: string;
  quoted_amount: number;
  needed_by: number;
  developer_table: { developer_name: string } | null;
};

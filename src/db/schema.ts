// import { createClient } from "@/src/lib/supabase/client";

// type ContractRow = {
//   contract_id: number;
//   title: string;
//   description: string;
//   status: string;
//   created_at: string;
//   due_date: string | null;
//   developer_table: { developer_name: string } | null;
// };

// const supabase = createClient();

// const { data: contracts, error } = await supabase
//   .from("contracts")
//   .select(
//     "contract_id, title, description, status, created_at, due_date, developer_table(developer_name)"
//   )
//   .eq("contractor_id", profile.contractor_id)   // your contractor row, found via auth_user_id
//   .order("created_at", { ascending: false })
//   .returns<ContractRow[]>();

// if (error) console.error(error);

// // replaces /count
// const counts = (contracts ?? []).reduce<Record<string, number>>((acc, c) => {
//   acc[c.status] = (acc[c.status] ?? 0) + 1;
//   return acc;
// }, {});

// // counts.active, counts.in_review, counts.completed, counts.pending, counts.cancelled

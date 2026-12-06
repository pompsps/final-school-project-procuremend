// "use client";

// import { useEffect, useState } from "react";
// import { createClient } from "@/src/lib/supabase/client";

// function ContractorsTable() {
//   const [contractors, setContractors] = useState([]);
//   const supabase = createClient();

//   useEffect(() => {
//     getContractors();
//   }, []);

//   async function getContractors() {
//     const { data, error } = await supabase.from("contractor_table").fetch("");
//     if (error) {
//       console.error("Error fetching contractors:", error);
//     } else {
//       setContractors(data);
//     }
//   }

//   return (
//     <div>
//       <h1>Contractors</h1>
//       {}
//     </div>
//   );
// }

// export default ContractorsTable;

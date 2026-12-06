// "use client";
// import Link from "next/link";
// import { usePathname } from "next/navigation";

// const items = [
//   { href: "/dashboard", label: "Dashboard" },
//   { href: "/projects", label: "Projects" },
//   { href: "/purchase-orders", label: "Purchase orders" },
// ];

// export function SidebarNav() {
//   const path = usePathname();
//   return (
//     <nav className="flex gap-1 lg:flex-col">
//       {items.map((i) => {
//         const on = path === i.href || path.startsWith(i.href + "/");
//         return (
//           <Link key={i.href} href={i.href} aria-current={on ? "page" : undefined}
//             className={`rounded-lg px-3 py-2 text-sm font-medium transition ${on ? "bg-white text-ink" : "text-white/70 hover:bg-white/10 hover:text-white"}`}>
//             {i.label}
//           </Link>
//         );
//       })}
//     </nav>
//   );
// }

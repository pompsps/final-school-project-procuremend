"use client";
import { useState } from "react";

export function RoleToggle() {
  const [role, setRole] = useState<"developer" | "contractor">("developer");
  return (
    <div role="radiogroup" aria-label="Account type" className="grid grid-cols-2 gap-1 rounded-lg bg-stone-200/70 p-1">
      <input type="hidden" name="role" value={role} />
      {(["developer", "contractor"] as const).map((r) => (
        <button key={r} type="button" role="radio" aria-checked={role === r} onClick={() => setRole(r)}
          className={`rounded-md py-2 text-sm font-medium capitalize transition ${role === r ? "bg-white shadow-sm text-ink" : "text-stone-500 hover:text-ink"}`}>
          {r}
        </button>
      ))}
    </div>
  );
}

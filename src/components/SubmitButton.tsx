"use client";
import { useFormStatus } from "react-dom";

export function SubmitButton({ children, className = "", pendingText = "Please wait…", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} {...rest}
      className={`rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-black disabled:opacity-60 ${className}`}>
      {pending ? pendingText : children}
    </button>
  );
}

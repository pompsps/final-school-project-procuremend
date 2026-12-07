// src/components/page-loading.tsx
// Skeleton that mirrors the Overview layout: greeting, 4 stat cards, 2 charts.
// No hooks, so it works in server and client components.

function Block({ className = "" }: { className?: string }) {
  return (
    <div
      className={`rounded bg-[#162222]/10 motion-safe:animate-pulse ${className}`}
    />
  );
}

export default function PageLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid w-full grid-cols-4 gap-2 animate-pulse">
      <span className="sr-only">Loading your workspace...</span>

      {/* greeting */}
      <div className="col-span-4 mb-5 space-y-2 md:col-span-3">
        <Block className="h-8 w-2/3" />
        <Block className="h-4 w-1/2" />
      </div>

      {/* stat cards */}
      <div className="col-span-4 grid w-full grid-cols-2 gap-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="space-y-4 rounded border border-[#162222]/20 p-2">
            <Block className="h-3 w-1/2" />
            <Block className="h-6 w-1/3" />
            <Block className="h-3 w-3/4" />
          </div>
        ))}
      </div>

      {/* charts */}
      {Array.from({ length: 2 }).map((_, i) => (
        <div
          key={i}
          className="col-span-4 space-y-3 rounded border border-[#162222]/20 p-4 md:col-span-2">
          <Block className="h-4 w-1/3" />
          <Block className="h-3 w-1/2" />
          <Block className="h-48 w-full" />
        </div>
      ))}
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";

export type TrackedPO = {
  po_number: string;
  title: string;
  status: string; // draft | issued | acknowledged | processing | partially_delivered | fully_delivered | completed | cancelled
  order_date: string | null;
  expected_delivery_date: string | null;
  developer_name?: string | null;
};

type Props = {
  po: TrackedPO;
  progress: number; // 0-100, e.g. received qty / ordered qty
  supplierName?: string;
  supplierLocation?: string;
  siteName?: string;
  updatedLabel?: string;
};

const GREEN = "#4f7a5c";
const DEEP = "#1f3d2b";

// how many of the 4 steps are finished for each PO status
const DONE_BY_STATUS: Record<string, number> = {
  draft: 0,
  issued: 1,
  acknowledged: 2,
  processing: 2,
  partially_delivered: 3,
  fully_delivered: 4,
  completed: 4,
  cancelled: 0,
};

const STATUS_TEXT: Record<string, string> = {
  draft: "Order is still a draft",
  issued: "Waiting for the supplier to confirm",
  acknowledged: "Supplier confirmed the order",
  processing: "Order is being prepared",
  partially_delivered: "Part of the order has arrived",
  fully_delivered: "Order delivered in full",
  completed: "Order completed",
  cancelled: "Order was cancelled",
};

const PATH =
  "M 40 100 C 150 112, 210 40, 330 52 S 470 108, 580 92 S 720 36, 860 48";

function fmt(date: string | null | undefined) {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default function DeliveryTracking({
  po,
  progress,
  supplierName = "Supplier",
  supplierLocation,
  siteName = "Project site",
  updatedLabel = "Updated just now",
}: Props) {
  const cancelled = po.status === "cancelled";
  const done = DONE_BY_STATUS[po.status] ?? 0;
  const pct = Math.max(0, Math.min(100, Math.round(progress)));

  // place the pin on the dashed route according to progress
  const pathRef = useRef<SVGPathElement>(null);
  const [pin, setPin] = useState({ x: 40, y: 100 });
  useEffect(() => {
    const p = pathRef.current;
    if (!p) return;
    const pt = p.getPointAtLength((p.getTotalLength() * pct) / 100);
    setPin({ x: pt.x, y: pt.y });
  }, [pct]);

  const steps = [
    {
      label: "PO submitted",
      sub: `${fmt(po.order_date)}${po.developer_name ? " · " + po.developer_name : ""}`,
    },
    {
      label: "Vendor confirmation",
      sub: done >= 2 ? "Confirmed" : "Awaiting approval",
    },
    {
      label: "Dispatched",
      sub: done >= 3 ? "On the way" : `Estimated ${fmt(po.expected_delivery_date)}`,
    },
    { label: "Delivered to site", sub: siteName },
  ];

  return (
    <section
      className="w-full rounded border border-[#162222]/20 bg-white p-5"
      aria-label="Delivery tracking">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-medium">Delivery tracking</h2>
          <p className="text-sm opacity-60">
            Latest known location and expected arrival
          </p>
        </div>
        {!cancelled && (
          <span className="flex items-center gap-2 text-xs opacity-70">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ background: GREEN }}
            />
            Live status
          </span>
        )}
      </header>

      {/* Route map */}
      <div className="mt-4 overflow-hidden rounded border border-[#162222]/10 bg-[#f1f4ee]">
        <svg
          viewBox="0 0 900 160"
          preserveAspectRatio="xMidYMid slice"
          className="h-36 w-full"
          role="img"
          aria-label={`Delivery route, ${pct}% complete`}>
          {/* faint street grid */}
          <g stroke="#dfe5da" strokeWidth="6" strokeLinecap="round">
            <line x1="60" y1="20" x2="260" y2="150" />
            <line x1="300" y1="0" x2="420" y2="160" />
            <line x1="560" y1="10" x2="700" y2="150" />
            <line x1="0" y1="130" x2="900" y2="70" strokeWidth="3" />
          </g>

          <path
            ref={pathRef}
            d={PATH}
            fill="none"
            stroke={GREEN}
            strokeWidth="3"
            strokeDasharray="2 9"
            strokeLinecap="round"
            opacity={cancelled ? 0.35 : 1}
          />

          {/* origin */}
          <ellipse cx="40" cy="100" rx="14" ry="8" fill="none" stroke={DEEP} strokeWidth="3" />
          <text x="40" y="126" fontSize="10" textAnchor="middle" fill={DEEP}>
            Supplier
          </text>

          {/* destination */}
          <ellipse cx="860" cy="48" rx="14" ry="7" fill={DEEP} />
          <text x="860" y="30" fontSize="10" textAnchor="middle" fill={DEEP}>
            {siteName}
          </text>

          {/* current position */}
          {!cancelled && (
            <g transform={`translate(${pin.x} ${pin.y})`}>
              <circle r="16" fill={GREEN} opacity="0.18" />
              <circle r="9" fill={GREEN} stroke="#fff" strokeWidth="2.5" />
            </g>
          )}
        </svg>
      </div>

      {/* Location summary */}
      <div className="mt-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded text-lg"
            style={{ background: "#e8eee6", color: GREEN }}
            aria-hidden>
            ▤
          </div>
          <div>
            <p className="text-sm font-medium">{supplierName}</p>
            <p className="text-xs opacity-60">
              {supplierLocation ? `${supplierLocation}. ` : ""}
              {STATUS_TEXT[po.status] ?? po.status}
            </p>
          </div>
        </div>
        <p className="text-xs opacity-50">{updatedLabel}</p>
      </div>

      {/* ETA banner */}
      <div className="mt-3 rounded bg-[#f4f4f1] px-4 py-3 text-sm">
        {cancelled
          ? "This order was cancelled."
          : done >= 4
            ? "Delivered."
            : `Estimated delivery ${fmt(po.expected_delivery_date)}`}
      </div>

      {/* Progress bar */}
      <div className="mt-5">
        <div className="mb-1 flex justify-between text-xs opacity-60">
          <span>Delivery progress</span>
          <span>{pct}%</span>
        </div>
        <div
          className="h-1.5 w-full rounded-full bg-[#e8e8e4]"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}>
          <div
            className="h-full rounded-full"
            style={{ width: `${pct}%`, background: GREEN }}
          />
        </div>
      </div>

      {/* Stepper */}
      <ol className="relative mt-6 grid grid-cols-4 gap-2 border-t border-[#162222]/10 pt-5">
        {/* connecting line */}
        <span className="absolute left-[12.5%] right-[12.5%] top-[34px] h-px bg-[#d8d8d2]" />
        {steps.map((s, i) => {
          const isDone = !cancelled && i < done;
          const isCurrent = !cancelled && i === done;
          return (
            <li key={s.label} className="relative flex flex-col items-center text-center">
              <span
                className="z-10 flex h-5 w-5 items-center justify-center rounded-full border-2 bg-white text-[10px] text-white"
                style={{
                  borderColor: isDone || isCurrent ? GREEN : "#d0d0ca",
                  background: isDone ? GREEN : "#fff",
                }}>
                {isDone && "✓"}
                {isCurrent && (
                  <span
                    className="block h-2 w-2 rounded-full"
                    style={{ background: GREEN }}
                  />
                )}
              </span>
              <p className={`mt-2 text-xs font-medium ${isDone || isCurrent ? "" : "opacity-50"}`}>
                {s.label}
              </p>
              <p className="text-[11px] opacity-50">{s.sub}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Point = { month: string; amount: number };

export function POChart({ data }: { data: Point[] }) {
  return (
    <div className="flex flex-col h-64 gap-2">
      <div>
        <p>Overview: Purchase orders</p>
        <p className="text-xs">Committed spend across active purchase orders</p>
      </div>

      <div className="min-h-0 flex-1 border p-2 rounded border-[#162222]/10">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{
              top: 10,
              right: 0,
              left: -10,
              bottom: 10,
            }}>
            <defs>
              <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4f7a5c" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#4f7a5c" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              strokeDasharray="3 3"
              stroke="#e5e7eb"
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              fontSize={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              fontSize={11}
              tickFormatter={(v) => `₱${v / 1000}k`}
            />
            <Tooltip formatter={(v) => `₱${Number(v).toLocaleString()}`} />

            <Area
              type="monotone"
              dataKey="amount"
              stroke="#4f7a5c"
              strokeWidth={2.5}
              fill="url(#spendFill)"
              activeDot={{ r: 5 }}
              isAnimationActive={true}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function ProcurementChart({ data }: { data: Point[] }) {
  return (
    <div className="flex flex-col h-64 gap-2">
      <div>
        <p>Overview: Procurements</p>
        <p className="text-xs">Quoted value of requests in your pipeline</p>
      </div>

      <div className="min-h-0 flex-1 border p-2 rounded border-[#162222]/10">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{
              top: 10,
              right: 0,
              left: -10,
              bottom: 10,
            }}>
            <defs>
              <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4f7a5c" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#4f7a5c" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              strokeDasharray="3 3"
              stroke="#e5e7eb"
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              fontSize={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              fontSize={11}
              tickFormatter={(v) => `₱${v / 1000}k`}
            />
            <Tooltip formatter={(v) => `₱${Number(v).toLocaleString()}`} />

            <Area
              type="monotone"
              dataKey="amount"
              stroke="#4f7a5c"
              strokeWidth={2.5}
              fill="url(#spendFill)"
              activeDot={{ r: 5 }}
              isAnimationActive={true}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

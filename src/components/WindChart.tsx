"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { ChartPoint } from "@/lib/types";

export default function WindChart({ data }: { data: ChartPoint[] }) {
  return (
    <div className="h-[360px] w-full min-h-[280px] sm:min-h-[320px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 8, right: 8, left: 8, bottom: 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-700" />
          <XAxis
            dataKey="startTimeLabel"
            tick={{ fontSize: 11 }}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 11 }}
            tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
            label={{ value: "MW", angle: -90, position: "insideLeft" }}
          />
          <Tooltip
            formatter={(value: number) => [value?.toLocaleString() ?? "—", ""]}
            labelFormatter={(_, payload) =>
              payload?.[0]?.payload?.startTime ?? ""
            }
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="actual"
            name="Actual (MW)"
            stroke="#2563eb"
            strokeWidth={2}
            dot={false}
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="forecast"
            name="Forecast (MW)"
            stroke="#16a34a"
            strokeWidth={2}
            dot={false}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

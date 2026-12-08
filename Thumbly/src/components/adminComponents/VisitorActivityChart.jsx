import React, { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

// Default dataset matching the visitor/login analytics shape
const DEFAULT_DATA = [
  { x: 0, y: 6, label: "2026-12-03", visits: 2, logins: 4 },
  { x: 1, y: 7, label: "2026-12-05", visits: 7, logins: 0 },
  { x: 2, y: 149, label: "2026-12-06", visits: 149, logins: 0 },
  { x: 3, y: 127, label: "2026-12-08", visits: 73, logins: 54 },
];

// Custom tooltip showing date, visits, logins, and total (y) on hover
function CustomChartTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;

  const point = payload[0]?.payload;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-md">
      <p className="mb-1.5 font-bold text-slate-900">{label}</p>
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-4 text-teal-700">
          <span className="font-medium">Visits:</span>
          <span className="font-bold tabular-nums">{point?.visits ?? 0}</span>
        </div>
        <div className="flex items-center justify-between gap-4 text-indigo-700">
          <span className="font-medium">Logins:</span>
          <span className="font-bold tabular-nums">{point?.logins ?? 0}</span>
        </div>
        {typeof point?.y === "number" && (
          <div className="mt-1 flex items-center justify-between gap-4 border-t border-slate-100 pt-1 text-slate-600">
            <span>Total (y):</span>
            <span className="font-semibold tabular-nums">{point.y}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VisitorActivityChart({
  apiData = DEFAULT_DATA,
  title = "Visits vs Logins",
  defaultChartType = "area", // "area" | "bar"
}) {
  // Toggle between area chart and grouped bar chart
  const [chartType, setChartType] = useState(defaultChartType);
  // Optional toggles to show/hide individual series
  const [showVisits, setShowVisits] = useState(true);
  const [showLogins, setShowLogins] = useState(true);

  
    console.log("apiData =", apiData);
  const safeData = Array.isArray(apiData?.coordinates
) ? apiData?.coordinates
 : [];

  if (safeData.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        No chart data available.
      </div>
    );
  }

  return (
    <div className="h-full rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
      {/* Header with title, series filters, and chart type switcher */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500">
            Hover over points to inspect daily visits and logins
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Toggle Visits series */}
          <button
            type="button"
            onClick={() => setShowVisits((prev) => !prev)}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
              showVisits
                ? "border-teal-200 bg-teal-50 text-teal-700"
                : "border-slate-200 bg-white text-slate-400"
            }`}
          >
            Visits
          </button>

          {/* Toggle Logins series */}
          <button
            type="button"
            onClick={() => setShowLogins((prev) => !prev)}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
              showLogins
                ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                : "border-slate-200 bg-white text-slate-400"
            }`}
          >
            Logins
          </button>

          {/* Switch between Area and Bar visualization */}
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setChartType("area")}
              className={`rounded-md px-2.5 py-1 font-medium transition ${
                chartType === "area"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Area
            </button>
            <button
              type="button"
              onClick={() => setChartType("bar")}
              className={`rounded-md px-2.5 py-1 font-medium transition ${
                chartType === "bar"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Bar
            </button>
          </div>
        </div>
      </div>

      {/* Responsive chart container */}
      <div className="w-full h-full ">
        <ResponsiveContainer width="100%" height="80%">
          {chartType === "bar" ? (
            <BarChart
              data={safeData}
              margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={{ stroke: "#cbd5e1" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<CustomChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
              {showVisits && (
                <Bar
                  dataKey="visits"
                  name="Visits"
                  fill="#0d9488"
                  radius={[6, 6, 0, 0]}
                />
              )}
              {showLogins && (
                <Bar
                  dataKey="logins"
                  name="Logins"
                  fill="#4f46e5"
                  radius={[6, 6, 0, 0]}
                />
              )}
            </BarChart>
          ) : (
            <AreaChart
              data={safeData}
              margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
            >
              <defs>
                <linearGradient id="visitsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0d9488" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#0d9488" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="loginsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={{ stroke: "#cbd5e1" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<CustomChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
              {showVisits && (
                <Area
                  type="monotone"
                  dataKey="visits"
                  name="Visits"
                  stroke="#0d9488"
                  strokeWidth={2.5}
                  fill="url(#visitsGradient)"
                  activeDot={{ r: 5 }}
                />
              )}
              {showLogins && (
                <Area
                  type="monotone"
                  dataKey="logins"
                  name="Logins"
                  stroke="#4f46e5"
                  strokeWidth={2.5}
                  fill="url(#loginsGradient)"
                  activeDot={{ r: 5 }}
                />
              )}
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
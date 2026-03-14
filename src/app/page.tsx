"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import WindChart from "@/components/WindChart";
import { pickForecastsForHorizon } from "@/lib/forecastFilter";
import type { ChartPoint, FuelHHRow, WindForRow } from "@/lib/types";

const JAN_START = "2024-01-01T00:00:00.000Z";
const JAN_END = "2024-01-31T23:30:00.000Z";

function toLocalISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const h = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${y}-${m}-${day}T${h}:${min}`;
}

function formatChartLabel(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCDate()}/${d.getUTCMonth() + 1} ${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
}

export default function Home() {
  const [startInput, setStartInput] = useState("2024-01-01T00:00");
  const [endInput, setEndInput] = useState("2024-01-07T23:30");
  const [horizonHours, setHorizonHours] = useState(4);
  const [actuals, setActuals] = useState<FuelHHRow[]>([]);
  const [forecasts, setForecasts] = useState<WindForRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const startTime = useMemo(() => new Date(startInput + "Z").getTime(), [startInput]);
  const endTime = useMemo(() => new Date(endInput + "Z").getTime(), [endInput]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [actualsRes, forecastsRes] = await Promise.all([
        fetch("/api/actuals?settlementDateFrom=2024-01-01&settlementDateTo=2024-01-31"),
        fetch("/api/forecasts?publishDateTimeFrom=2023-12-31T00:00:00Z&publishDateTimeTo=2024-01-31T23:59:59Z"),
      ]);
      if (!actualsRes.ok) throw new Error(`Actuals: ${actualsRes.status}`);
      if (!forecastsRes.ok) throw new Error(`Forecasts: ${forecastsRes.status}`);
      const [a, f] = await Promise.all([actualsRes.json(), forecastsRes.json()]);
      setActuals(a);
      setForecasts(f);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to fetch");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const chartData = useMemo((): ChartPoint[] => {
    const actualsByStart = new Map<string, number>();
    for (const r of actuals) {
      const t = new Date(r.startTime).getTime();
      if (t >= startTime && t <= endTime) actualsByStart.set(r.startTime, r.generation);
    }
    const forecastMap = pickForecastsForHorizon(forecasts, horizonHours);
    const times = new Set<string>();
    actualsByStart.forEach((_, k) => times.add(k));
    forecastMap.forEach((_, k) => {
      const t = new Date(k).getTime();
      if (t >= startTime && t <= endTime) times.add(k);
    });
    const sorted = Array.from(times).sort();
    return sorted.map((startTimeKey) => ({
      startTime: startTimeKey,
      startTimeLabel: formatChartLabel(startTimeKey),
      actual: actualsByStart.get(startTimeKey) ?? null,
      forecast: forecastMap.get(startTimeKey)?.generation ?? null,
    }));
  }, [actuals, forecasts, horizonHours, startTime, endTime]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <header className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            UK Wind Power — Actual vs Forecast
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            January 2024 · Elexon BMRS (FUELHH & WINDFOR) · times in UTC
          </p>
        </header>

        <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium">Start time</label>
              <input
                type="datetime-local"
                value={startInput}
                onChange={(e) => setStartInput(e.target.value)}
                min="2024-01-01T00:00"
                max="2024-01-31T23:30"
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">End time</label>
              <input
                type="datetime-local"
                value={endInput}
                onChange={(e) => setEndInput(e.target.value)}
                min="2024-01-01T00:00"
                max="2024-01-31T23:30"
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-1">
              <label className="mb-1 block text-sm font-medium">
                Forecast horizon: {horizonHours} h
              </label>
              <input
                type="range"
                min={0}
                max={48}
                value={horizonHours}
                onChange={(e) => setHorizonHours(Number(e.target.value))}
                className="mt-2 w-full accent-emerald-600"
              />
              <p className="mt-1 text-xs text-zinc-500">
                Use latest forecast made at least this many hours before target time (0–48 h).
              </p>
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-lg bg-red-100 px-4 py-2 text-sm text-red-800 dark:bg-red-900/30 dark:text-red-200">
              {error}
            </div>
          )}

          {loading ? (
            <div className="mt-6 flex items-center justify-center py-16 text-zinc-500">
              Loading actuals and forecasts…
            </div>
          ) : (
            <div className="mt-6">
              <WindChart data={chartData} />
            </div>
          )}
        </section>

        <footer className="mt-6 text-center text-xs text-zinc-500">
          Blue = actual (FUELHH). Green = forecast (WINDFOR, horizon filter applied).
        </footer>
      </div>
    </div>
  );
}

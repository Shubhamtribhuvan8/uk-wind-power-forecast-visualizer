import type { WindForRow } from "./types";

const MS_PER_HOUR = 60 * 60 * 1000;

/**
 * Forecast horizon in hours = startTime - publishTime.
 * Keep only 0 <= horizon <= 48 hours.
 */
function horizonHours(row: WindForRow): number {
  const start = new Date(row.startTime).getTime();
  const publish = new Date(row.publishTime).getTime();
  return (start - publish) / MS_PER_HOUR;
}

/**
 * For each target startTime, get the latest forecast where:
 * - forecast.startTime === target startTime
 * - publishTime <= targetTime - horizonHours (forecast was made at least X hours before target)
 * - 0 <= (startTime - publishTime) <= 48
 */
export function pickForecastsForHorizon(
  forecasts: WindForRow[],
  horizonHoursRequired: number
): Map<string, WindForRow> {
  const byStartTime = new Map<string, WindForRow[]>();

  for (const row of forecasts) {
    const h = horizonHours(row);
    if (h < 0 || h > 48) continue;
    const key = row.startTime;
    if (!byStartTime.has(key)) byStartTime.set(key, []);
    byStartTime.get(key)!.push(row);
  }

  const result = new Map<string, WindForRow>();
  for (const [startTime, rows] of byStartTime) {
    const targetTime = new Date(startTime).getTime();
    const cutoff = targetTime - horizonHoursRequired * MS_PER_HOUR;
    const valid = rows.filter((r) => new Date(r.publishTime).getTime() <= cutoff);
    if (valid.length === 0) continue;
    valid.sort((a, b) => new Date(b.publishTime).getTime() - new Date(a.publishTime).getTime());
    result.set(startTime, valid[0]);
  }
  return result;
}

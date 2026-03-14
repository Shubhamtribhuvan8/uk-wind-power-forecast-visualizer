// Elexon FUELHH (actual generation) response item
export interface FuelHHRow {
  dataset: string;
  publishTime: string;
  startTime: string;
  settlementDate: string;
  settlementPeriod: number;
  fuelType: string;
  generation: number;
}

// Elexon WINDFOR (forecast) response item
export interface WindForRow {
  dataset: string;
  publishTime: string;
  startTime: string;
  generation: number;
}

// Chart point: one timestamp with optional actual and forecast (MW)
export interface ChartPoint {
  startTime: string;
  startTimeLabel: string;
  actual: number | null;
  forecast: number | null;
}

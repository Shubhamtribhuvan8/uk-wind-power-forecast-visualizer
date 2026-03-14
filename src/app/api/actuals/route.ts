import type { FuelHHRow } from "@/lib/types";

const BASE = "https://data.elexon.co.uk/bmrs/api/v1/datasets/FUELHH/stream";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get("settlementDateFrom") ?? "2024-01-01";
  const to = searchParams.get("settlementDateTo") ?? "2024-01-31";

  const url = `${BASE}?settlementDateFrom=${from}&settlementDateTo=${to}&fuelType=WIND`;
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) {
    return Response.json(
      { error: `Elexon API error: ${res.status}` },
      { status: res.status }
    );
  }
  const data = (await res.json()) as FuelHHRow[];
  return Response.json(data);
}

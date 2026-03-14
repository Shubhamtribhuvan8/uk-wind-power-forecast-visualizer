import type { WindForRow } from "@/lib/types";

const BASE = "https://data.elexon.co.uk/bmrs/api/v1/datasets/WINDFOR/stream";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get("publishDateTimeFrom") ?? "2023-12-31T00:00:00Z";
  const to = searchParams.get("publishDateTimeTo") ?? "2024-01-31T23:59:59Z";

  const url = `${BASE}?publishDateTimeFrom=${encodeURIComponent(from)}&publishDateTimeTo=${encodeURIComponent(to)}`;
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) {
    return Response.json(
      { error: `Elexon API error: ${res.status}` },
      { status: res.status }
    );
  }
  const data = (await res.json()) as WindForRow[];
  return Response.json(data);
}

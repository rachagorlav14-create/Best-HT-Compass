import { NextRequest, NextResponse } from "next/server";

import { csvToClinics, importClinics } from "@/lib/directory-store";
import type { Clinic } from "@/lib/data";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as {
    format?: "csv" | "json";
    csv?: string;
    clinics?: Partial<Clinic>[];
  };

  const records = body.format === "csv" ? csvToClinics(body.csv ?? "") : body.clinics ?? [];

  if (!records.length) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "No importable clinics found. CSV requires a header row such as name,brand,city,state,country,procedures,price_low,price_high,package_low,package_high.",
      },
      { status: 400 },
    );
  }

  const result = await importClinics(records, body.format === "csv" ? "csv" : "manual", `Admin ${body.format ?? "json"} import added ${records.length} clinic record(s).`);
  return NextResponse.json({ ok: true, ...result });
}

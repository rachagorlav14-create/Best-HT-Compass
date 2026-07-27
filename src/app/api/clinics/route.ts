import { NextRequest, NextResponse } from "next/server";

import { importClinics, readDirectoryDb, searchClinics } from "@/lib/directory-store";
import type { Clinic } from "@/lib/data";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const result = await searchClinics({
    country: searchParams.get("country") ?? undefined,
    city: searchParams.get("city") ?? undefined,
    procedure: searchParams.get("procedure") ?? undefined,
    budget: Number(searchParams.get("budget") ?? 400000),
    query: searchParams.get("query") ?? undefined,
    verifiedOnly: searchParams.get("verifiedOnly") === "true",
  });

  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as { clinic?: Partial<Clinic>; clinics?: Partial<Clinic>[] };
  const records = body.clinics ?? (body.clinic ? [body.clinic] : []);
  if (!records.length) {
    return NextResponse.json({ ok: false, message: "No clinic records supplied." }, { status: 400 });
  }

  const result = await importClinics(records, "manual", `Manual admin import added ${records.length} clinic record(s).`);
  const db = await readDirectoryDb();
  return NextResponse.json({ ok: true, ...result, stats: result ? buildApiStats(db.clinics) : undefined });
}

function buildApiStats(clinics: Clinic[]) {
  return {
    totalClinics: clinics.length,
    citiesCovered: new Set(clinics.map((clinic) => `${clinic.country}:${clinic.city}`)).size,
  };
}

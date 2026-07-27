import { NextRequest, NextResponse } from "next/server";

import { searchDoctors } from "@/lib/directory-store";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("query") ?? "";
  const result = await searchDoctors(query);
  return NextResponse.json(result);
}

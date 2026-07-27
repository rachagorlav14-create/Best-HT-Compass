import { NextRequest, NextResponse } from "next/server";

import { importGooglePlaces } from "@/lib/directory-store";
import { googlePlacesFieldMask, type GooglePlaceClinic, type GooglePlacesSyncResponse } from "@/lib/google-places";

export const runtime = "nodejs";

type GooglePlaceRaw = {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  googleMapsUri?: string;
  websiteUri?: string;
  internationalPhoneNumber?: string;
  nationalPhoneNumber?: string;
  rating?: number;
  userRatingCount?: number;
  regularOpeningHours?: { weekdayDescriptions?: string[] };
  photos?: { name?: string }[];
  businessStatus?: string;
  primaryType?: string;
  types?: string[];
};

type GooglePlacesRawResponse = {
  places?: GooglePlaceRaw[];
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
};

const countryRegionCode: Record<string, string> = {
  India: "IN",
  Turkey: "TR",
  Thailand: "TH",
  UAE: "AE",
  UK: "GB",
  USA: "US",
  Australia: "AU",
};

export async function POST(request: NextRequest) {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY ?? process.env.GOOGLE_MAPS_API_KEY;
  const body = (await request.json().catch(() => ({}))) as {
    country?: string;
    city?: string;
    keyword?: string;
    maxResultCount?: number;
    persist?: boolean;
  };

  const country = cleanText(body.country, "India");
  const city = cleanText(body.city, "Hyderabad");
  const keyword = cleanText(body.keyword, "hair transplant clinic");
  const maxResultCount = clamp(Number(body.maxResultCount ?? 8), 1, 20);
  const persist = body.persist === true;
  const query = `${keyword} in ${city}, ${country}`;

  if (!apiKey) {
    const response: GooglePlacesSyncResponse = {
      ok: false,
      configured: false,
      query,
      error: "GOOGLE_PLACES_API_KEY_MISSING",
      message: "Google data is not synced because GOOGLE_PLACES_API_KEY is not configured on the server.",
      setup: [
        "Create a Google Maps Platform project with Places API enabled.",
        "Add GOOGLE_PLACES_API_KEY to .env.local.",
        "Restart the Next.js dev server.",
        "Run sync again from Admin > Google Places sync.",
      ],
    };

    return NextResponse.json(response, { status: 503 });
  }

  const googleResponse = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": googlePlacesFieldMask,
    },
    body: JSON.stringify({
      textQuery: query,
      maxResultCount,
      regionCode: countryRegionCode[country],
    }),
    cache: "no-store",
  });

  const raw = (await googleResponse.json().catch(() => ({}))) as GooglePlacesRawResponse;

  if (!googleResponse.ok || raw.error) {
    const response: GooglePlacesSyncResponse = {
      ok: false,
      configured: true,
      query,
      error: raw.error?.status ?? "GOOGLE_PLACES_SYNC_FAILED",
      message: raw.error?.message ?? "Google Places sync failed. Check API key restrictions, billing, and Places API access.",
      status: raw.error?.code ?? googleResponse.status,
    };

    return NextResponse.json(response, { status: googleResponse.status || 502 });
  }

  const lastSynced = new Date().toISOString();
  const places = (raw.places ?? []).map((place): GooglePlaceClinic => {
    return {
      placeId: place.id ?? "unknown-place-id",
      name: place.displayName?.text ?? "Unnamed Google place",
      address: place.formattedAddress ?? "Address not returned",
      phone: place.internationalPhoneNumber ?? place.nationalPhoneNumber ?? null,
      website: place.websiteUri ?? null,
      rating: typeof place.rating === "number" ? place.rating : null,
      reviewCount: typeof place.userRatingCount === "number" ? place.userRatingCount : null,
      googleMapsUrl: place.googleMapsUri ?? null,
      businessStatus: place.businessStatus ?? null,
      openingHours: place.regularOpeningHours?.weekdayDescriptions ?? [],
      photoReferences: (place.photos ?? []).flatMap((photo) => (photo.name ? [photo.name] : [])),
      primaryType: place.primaryType ?? null,
      types: place.types ?? [],
      verificationStatus: "Google Places synced",
      dataConfidence: "Medium",
      source: "Google Places API",
      lastSynced,
    };
  });

  const persisted = persist && places.length > 0 ? await importGooglePlaces(places, { city, country, keyword }) : null;

  const response: GooglePlacesSyncResponse = {
    ok: true,
    configured: true,
    query,
    country,
    city,
    keyword,
    resultCount: places.length,
    places,
    message:
      places.length > 0
        ? persisted
          ? `Google Places data synced and saved to the local HT Compass database. ${persisted.imported} record(s) imported; ${persisted.total} total clinic records available.`
          : "Google Places data synced into this admin review session. Turn on Save results to local DB after admin review to persist them."
        : "Google Places returned no matching clinics for this query.",
    persisted: persisted
      ? {
          imported: persisted.imported,
          total: persisted.total,
          updatedAt: persisted.updatedAt,
        }
      : null,
  };

  return NextResponse.json(response);
}

function cleanText(value: string | undefined, fallback: string) {
  const cleaned = value?.trim();
  return cleaned ? cleaned.slice(0, 120) : fallback;
}

function clamp(value: number, min: number, max: number) {
  if (Number.isNaN(value)) return min;
  return Math.min(Math.max(value, min), max);
}

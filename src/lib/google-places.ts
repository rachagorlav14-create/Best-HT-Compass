export type GooglePlaceClinic = {
  placeId: string;
  name: string;
  address: string;
  phone: string | null;
  website: string | null;
  rating: number | null;
  reviewCount: number | null;
  googleMapsUrl: string | null;
  businessStatus: string | null;
  openingHours: string[];
  photoReferences: string[];
  primaryType: string | null;
  types: string[];
  verificationStatus: "Google Places synced";
  dataConfidence: "Medium";
  source: "Google Places API";
  lastSynced: string;
};

export type GooglePlacesSyncResponse =
  | {
      ok: true;
      configured: true;
      query: string;
      city: string;
      country: string;
      keyword: string;
      resultCount: number;
      places: GooglePlaceClinic[];
      message: string;
      persisted: {
        imported: number;
        total: number;
        updatedAt: string;
      } | null;
    }
  | {
      ok: false;
      configured: false;
      query?: string;
      error: "GOOGLE_PLACES_API_KEY_MISSING";
      message: string;
      setup: string[];
    }
  | {
      ok: false;
      configured: true;
      query?: string;
      error: string;
      message: string;
      status?: number;
    };

export const googlePlacesFieldMask = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.googleMapsUri",
  "places.websiteUri",
  "places.internationalPhoneNumber",
  "places.nationalPhoneNumber",
  "places.rating",
  "places.userRatingCount",
  "places.regularOpeningHours",
  "places.photos",
  "places.businessStatus",
  "places.primaryType",
  "places.types",
].join(",");

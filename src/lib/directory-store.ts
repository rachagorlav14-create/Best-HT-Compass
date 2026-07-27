import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { clinics as staticClinics, doctorProfiles as staticDoctors, type Clinic, type DataConfidence, type DataSource } from "@/lib/data";
import type { GooglePlaceClinic } from "@/lib/google-places";

type DoctorProfile = (typeof staticDoctors)[number];

export type DirectoryImportLog = {
  id: string;
  provider: "manual" | "csv" | "google-places" | "seed";
  city?: string;
  country?: string;
  keyword?: string;
  status: "imported" | "review-required" | "failed";
  recordCount: number;
  message: string;
  createdAt: string;
};

export type DirectoryDb = {
  version: 1;
  updatedAt: string;
  clinics: Clinic[];
  doctors: DoctorProfile[];
  imports: DirectoryImportLog[];
};

export type ClinicSearchParams = {
  country?: string;
  city?: string;
  procedure?: string;
  budget?: number;
  query?: string;
  verifiedOnly?: boolean;
};

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "ht-compass-db.json");

const indiaClinicSeeds: Clinic[] = [
  createClinicSeed("dr-madhu-hyderabad", "Dr. Madhu's Advanced Hair Transplant Centre", "Dr. Madhu's", "Hyderabad", "Telangana", ["FUE", "FUT", "PRP/GFC"], 40, 140),
  createClinicSeed("la-densitae-pune", "La Densitae Hair Transplant Centre", "La Densitae", "Pune", "Maharashtra", ["FUE", "DHI", "PRP/GFC"], 35, 130),
  createClinicSeed("dermaclinix-delhi", "Dermaclinix", "Dermaclinix", "Delhi NCR", "Delhi NCR", ["FUE", "FUT", "DHI"], 50, 180),
  createClinicSeed("radiance-chennai", "Radiance Hair Transplant Clinic", "Radiance", "Chennai", "Tamil Nadu", ["FUE", "PRP/GFC"], 35, 125),
  createClinicSeed("hair-sure-hyderabad", "Hair Sure Hair Transplant Centre", "Hair Sure", "Hyderabad", "Telangana", ["FUE", "FUT", "PRP/GFC"], 35, 130),
  createClinicSeed("qr678-mumbai", "QR678 Hair Regrowth and Transplant Clinic", "QR678", "Mumbai", "Maharashtra", ["FUE", "PRP/GFC"], 45, 165),
  createClinicSeed("saraswat-agra", "Saraswat Hospital Hair Transplant Centre", "Saraswat Hospital", "Agra", "Uttar Pradesh", ["FUE", "FUT"], 35, 130),
  createClinicSeed("hairfree-hairgrow-ahmedabad", "Hairfree & Hairgrow Clinic", "Hairfree & Hairgrow", "Ahmedabad", "Gujarat", ["FUE", "DHI", "PRP/GFC"], 35, 130),
  createClinicSeed("enhance-kolkata", "Enhance Clinics", "Enhance", "Kolkata", "West Bengal", ["FUE", "DHI", "PRP/GFC"], 40, 155),
  createClinicSeed("skin-and-shape-jaipur", "Skin and Shape Clinic", "Skin and Shape", "Jaipur", "Rajasthan", ["FUE", "PRP/GFC"], 30, 115),
  createClinicSeed("cutis-bangalore", "Cutis Hair Transplant Centre", "Cutis", "Bangalore", "Karnataka", ["FUE", "FUT", "PRP/GFC"], 45, 160),
  createClinicSeed("blossom-kochi", "Blossom Hair Transplant Centre", "Blossom", "Kochi", "Kerala", ["FUE", "PRP/GFC"], 35, 125),
  createClinicSeed("reviva-chandigarh", "Reviva Clinic", "Reviva", "Chandigarh", "Chandigarh", ["FUE", "FUT", "PRP/GFC"], 40, 150),
  createClinicSeed("dermatouch-surat", "Dermatouch Hair Transplant Clinic", "Dermatouch", "Surat", "Gujarat", ["FUE", "DHI"], 35, 130),
  createClinicSeed("vplant-vijayawada", "V Plant Advanced Hair Clinic", "V Plant", "Vijayawada", "Andhra Pradesh", ["FUE", "PRP/GFC"], 30, 115),
];

export async function readDirectoryDb(): Promise<DirectoryDb> {
  try {
    const raw = await readFile(DB_PATH, "utf8");
    return normalizeDb(JSON.parse(raw) as DirectoryDb);
  } catch {
    const seeded = normalizeDb({
      version: 1,
      updatedAt: new Date().toISOString(),
      clinics: mergeClinics([...staticClinics, ...indiaClinicSeeds]),
      doctors: [...staticDoctors, ...indiaDoctorSeeds],
      imports: [
        {
          id: createId("seed"),
          provider: "seed",
          status: "review-required",
          recordCount: staticClinics.length + indiaClinicSeeds.length,
          message: "Initial India-wide sync-ready clinic seed created. Verify every record before recommendation use.",
          createdAt: new Date().toISOString(),
        },
      ],
    });
    await writeDirectoryDb(seeded);
    return seeded;
  }
}

export async function writeDirectoryDb(db: DirectoryDb) {
  await mkdir(path.dirname(DB_PATH), { recursive: true });
  await writeFile(DB_PATH, `${JSON.stringify(normalizeDb(db), null, 2)}\n`, "utf8");
}

export async function searchClinics(params: ClinicSearchParams) {
  const db = await readDirectoryDb();
  const country = params.country ?? "India";
  const city = params.city ?? "All cities";
  const procedure = params.procedure ?? "All procedures";
  const budget = Number(params.budget ?? 400000);
  const query = (params.query ?? "").trim().toLowerCase();

  const clinics = db.clinics
    .filter((clinic) => clinic.country === country || country === "Worldwide")
    .filter((clinic) => (city === "All cities" ? true : clinic.city === city || query.length > 0))
    .filter((clinic) => clinic.procedures.includes(procedure) || procedure === "All procedures")
    .filter((clinic) => (params.verifiedOnly ? clinic.verificationStatus === "Admin verified" || clinic.verificationStatus === "Google Places synced" : true))
    .filter((clinic) => `${clinic.name} ${clinic.brand} ${clinic.branch} ${clinic.city} ${clinic.state} ${clinic.notes}`.toLowerCase().includes(query))
    .sort((a, b) => scoreDirectoryClinic(b, city, budget, procedure) - scoreDirectoryClinic(a, city, budget, procedure));

  return {
    clinics,
    total: clinics.length,
    updatedAt: db.updatedAt,
    stats: buildStats(db.clinics),
  };
}

export async function searchDoctors(query = "") {
  const db = await readDirectoryDb();
  const normalizedQuery = query.trim().toLowerCase();
  const doctors = db.doctors.filter((doctor) =>
    `${doctor.name} ${doctor.clinic} ${doctor.city} ${doctor.qualification} ${doctor.techniques.join(" ")}`.toLowerCase().includes(normalizedQuery),
  );
  return { doctors, total: doctors.length, updatedAt: db.updatedAt };
}

export async function importClinics(records: Partial<Clinic>[], provider: DirectoryImportLog["provider"], message: string) {
  const db = await readDirectoryDb();
  const normalized = records.map(normalizeClinicInput).filter(Boolean) as Clinic[];
  const clinics = mergeClinics([...db.clinics, ...normalized]);
  const now = new Date().toISOString();
  const nextDb: DirectoryDb = {
    ...db,
    updatedAt: now,
    clinics,
    imports: [
      {
        id: createId(provider),
        provider,
        status: "review-required" as const,
        recordCount: normalized.length,
        message,
        createdAt: now,
      },
      ...db.imports,
    ].slice(0, 100),
  };
  await writeDirectoryDb(nextDb);
  return { imported: normalized.length, total: clinics.length, updatedAt: now };
}

export async function importGooglePlaces(places: GooglePlaceClinic[], context: { city: string; country: string; keyword: string }) {
  const clinics = places.map((place) => googlePlaceToClinic(place, context.city, context.country));
  return importClinics(clinics, "google-places", `Imported ${places.length} Google Places result(s) for ${context.keyword} in ${context.city}, ${context.country}.`);
}

export function csvToClinics(csv: string) {
  const rows = parseCsv(csv).filter((row) => row.some(Boolean));
  const [headerRow, ...bodyRows] = rows;
  if (!headerRow?.length) return [];
  const headers = headerRow.map((header) => header.trim().toLowerCase());

  return bodyRows.map((row) => {
    const value = (name: string) => row[headers.indexOf(name)]?.trim();
    const procedures = value("procedures")?.split("|").map((item) => item.trim()).filter(Boolean);
    return normalizeClinicInput({
      id: value("id"),
      name: value("name") ?? value("clinic_name"),
      brand: value("brand"),
      branch: value("branch"),
      city: value("city"),
      state: value("state"),
      country: value("country"),
      address: value("address"),
      procedures: procedures?.length ? procedures : undefined,
      priceLow: Number(value("price_low") ?? value("priceLow")),
      priceHigh: Number(value("price_high") ?? value("priceHigh")),
      packageLow: Number(value("package_low") ?? value("packageLow")),
      packageHigh: Number(value("package_high") ?? value("packageHigh")),
      consultationFee: value("consultation_fee") ?? value("consultationFee"),
      verificationStatus: parseDataSource(value("verification_status") ?? value("verificationStatus")),
      dataConfidence: parseDataConfidence(value("data_confidence") ?? value("dataConfidence")),
      notes: value("notes"),
    });
  }).filter(Boolean) as Clinic[];
}

export function scoreDirectoryClinic(clinic: Clinic, city: string, budget: number, procedure: string) {
  const cityScore = clinic.city === city ? 24 : clinic.country === "India" ? 10 : 4;
  const budgetScore = clinic.packageLow <= budget ? 22 : clinic.packageLow <= budget * 1.3 ? 10 : 2;
  const procedureScore = clinic.procedures.includes(procedure) || procedure === "All procedures" ? 20 : 6;
  const verifiedScore = clinic.verificationStatus === "Admin verified" ? 18 : clinic.verificationStatus === "Google Places synced" ? 14 : clinic.verificationStatus === "User submitted" ? 6 : 4;
  const followUpScore = clinic.followUp.toLowerCase().includes("needs") ? 4 : 10;
  const priceClarity = clinic.dataConfidence === "High" ? 10 : clinic.dataConfidence === "Medium" ? 6 : 2;
  const ratingScore = clinic.rating ? Math.min(10, Math.round(clinic.rating * 2)) : 0;

  return clampNumber(cityScore + budgetScore + procedureScore + verifiedScore + followUpScore + priceClarity + ratingScore, 0, 100);
}

function createClinicSeed(id: string, name: string, brand: string, city: string, state: string, procedures: string[], priceLow: number, priceHigh: number): Clinic {
  return {
    id,
    name,
    brand,
    branch: "India branch profile pending verification",
    city,
    state,
    country: "India",
    address: "Address pending Google Places sync",
    procedures,
    priceLow,
    priceHigh,
    packageLow: Math.round(priceLow * 3000),
    packageHigh: Math.round(priceHigh * 4500),
    consultationFee: "Needs verification",
    workflow: "Workflow needs verification",
    followUp: "Needs verification",
    rating: null,
    reviewCount: null,
    reviewSource: "Seed list - Google Places not synced",
    verificationStatus: "Needs verification",
    dataConfidence: "Low",
    lastSynced: "Not synced",
    lastVerified: "Pending",
    pros: ["India coverage seed for search and admin verification", "Ready for Google Places/API enrichment"],
    cons: ["Address, phone, ratings, doctor involvement, and pricing must be verified"],
    redFlags: ["Do not book from this seed record without consultation and source review"],
    notes: "Seed record only. Use Google Places sync, clinic website review, and admin verification before showing as a trusted option.",
  };
}

const indiaDoctorSeeds: DoctorProfile[] = [
  createDoctorSeed("doctor-seed-hyderabad", "Doctor profile pending verification", "Dr. Madhu's Advanced Hair Transplant Centre", "Hyderabad", ["FUE", "FUT"]),
  createDoctorSeed("doctor-seed-delhi", "Surgeon profile pending verification", "Dermaclinix", "Delhi NCR", ["FUE", "DHI"]),
  createDoctorSeed("doctor-seed-pune", "Lead doctor pending verification", "La Densitae Hair Transplant Centre", "Pune", ["FUE", "DHI"]),
  createDoctorSeed("doctor-seed-bangalore", "Hair transplant surgeon pending verification", "Cutis Hair Transplant Centre", "Bangalore", ["FUE", "FUT"]),
  createDoctorSeed("doctor-seed-chandigarh", "Doctor profile pending verification", "Reviva Clinic", "Chandigarh", ["FUE", "FUT"]),
];

function createDoctorSeed(id: string, name: string, clinic: string, city: string, techniques: string[]): DoctorProfile {
  return {
    id,
    name,
    clinic,
    city,
    qualification: "Qualification pending admin verification",
    yearsExperience: "Needs verification",
    techniques,
    involvement: "Ask who performs extraction, slit-making, graft counting, and implantation",
    reputation: "No doctor ranking is shown until qualification, role, results transparency, and source data are verified.",
    verification: "Needs verification",
    confidence: "Low",
  };
}

function googlePlaceToClinic(place: GooglePlaceClinic, city: string, country: string): Clinic {
  return normalizeClinicInput({
    id: `google-${slugify(place.placeId)}`,
    name: place.name,
    brand: place.name,
    branch: "Google Places synced location",
    city,
    state: city,
    country,
    address: place.address,
    procedures: ["FUE", "DHI", "PRP/GFC"],
    priceLow: 35,
    priceHigh: 160,
    packageLow: 120000,
    packageHigh: 650000,
    consultationFee: "Needs manual verification",
    workflow: "Workflow needs verification",
    followUp: "Needs verification",
    rating: place.rating,
    reviewCount: place.reviewCount,
    reviewSource: "Google Places API",
    verificationStatus: "Google Places synced",
    dataConfidence: "Medium",
    lastSynced: place.lastSynced,
    lastVerified: "Pending admin review",
    pros: ["Google Places identity, address, rating, and review count synced when returned"],
    cons: ["Google data does not verify surgeon quality, package inclusions, outcomes, or per-graft price"],
    redFlags: ["Confirm surgeon involvement, donor plan, OT protocol, and aftercare before booking"],
    notes: `Google Maps: ${place.googleMapsUrl ?? "Not returned"}. Website: ${place.website ?? "Not returned"}. Phone: ${place.phone ?? "Not returned"}.`,
  }) as Clinic;
}

function normalizeClinicInput(input: Partial<Clinic>): Clinic | null {
  if (!input.name?.trim()) return null;
  const priceLow = positiveNumber(input.priceLow, 35);
  const priceHigh = Math.max(positiveNumber(input.priceHigh, 150), priceLow);
  const packageLow = positiveNumber(input.packageLow, Math.round(priceLow * 3000));
  const packageHigh = Math.max(positiveNumber(input.packageHigh, Math.round(priceHigh * 4500)), packageLow);
  return {
    id: input.id?.trim() ? slugify(input.id) : slugify(`${input.name}-${input.city ?? "india"}`),
    name: input.name.trim(),
    brand: input.brand?.trim() || input.name.trim(),
    branch: input.branch?.trim() || "Branch pending verification",
    city: input.city?.trim() || "All cities",
    state: input.state?.trim() || input.city?.trim() || "Needs verification",
    country: input.country?.trim() || "India",
    address: input.address?.trim() || "Address pending verification",
    procedures: input.procedures?.length ? input.procedures : ["FUE", "DHI", "PRP/GFC"],
    priceLow,
    priceHigh,
    packageLow,
    packageHigh,
    consultationFee: input.consultationFee?.trim() || "Needs verification",
    workflow: input.workflow ?? "Workflow needs verification",
    followUp: input.followUp?.trim() || "Needs verification",
    rating: typeof input.rating === "number" ? input.rating : null,
    reviewCount: typeof input.reviewCount === "number" ? input.reviewCount : null,
    reviewSource: input.reviewSource?.trim() || "Manual/admin import",
    verificationStatus: input.verificationStatus ?? "Needs verification",
    dataConfidence: input.dataConfidence ?? "Low",
    lastSynced: input.lastSynced?.trim() || "Not synced",
    lastVerified: input.lastVerified?.trim() || "Pending",
    pros: input.pros?.length ? input.pros : ["Imported for admin review"],
    cons: input.cons?.length ? input.cons : ["Needs source verification"],
    redFlags: input.redFlags?.length ? input.redFlags : ["Confirm surgeon involvement and final pricing"],
    notes: input.notes?.trim() || "Imported record. Admin should verify before recommendation use.",
  };
}

function mergeClinics(records: Clinic[]) {
  const byId = new Map<string, Clinic>();
  for (const record of records) {
    byId.set(record.id, record);
  }
  return Array.from(byId.values()).sort((a, b) => a.country.localeCompare(b.country) || a.city.localeCompare(b.city) || a.name.localeCompare(b.name));
}

function normalizeDb(db: DirectoryDb): DirectoryDb {
  return {
    version: 1,
    updatedAt: db.updatedAt ?? new Date().toISOString(),
    clinics: mergeClinics((db.clinics ?? []).map((clinic) => normalizeClinicInput(clinic)).filter(Boolean) as Clinic[]),
    doctors: db.doctors ?? [],
    imports: db.imports ?? [],
  };
}

function buildStats(clinics: Clinic[]) {
  return {
    totalClinics: clinics.length,
    indiaCitiesCovered: new Set(clinics.filter((clinic) => clinic.country === "India").map((clinic) => clinic.city)).size,
    googleSynced: clinics.filter((clinic) => clinic.verificationStatus === "Google Places synced").length,
    adminVerified: clinics.filter((clinic) => clinic.verificationStatus === "Admin verified").length,
    needsVerification: clinics.filter((clinic) => clinic.verificationStatus === "Needs verification" || clinic.verificationStatus === "Sample data").length,
  };
}

function parseCsv(csv: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < csv.length; index += 1) {
    const char = csv[index];
    const next = csv[index + 1];
    if (char === '"' && quoted && next === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }

  row.push(cell);
  rows.push(row);
  return rows;
}

function parseDataSource(value?: string): DataSource | undefined {
  const allowed: DataSource[] = ["Sample data", "Needs verification", "Admin verified", "Google Places synced", "User submitted"];
  return allowed.find((item) => item.toLowerCase() === value?.trim().toLowerCase());
}

function parseDataConfidence(value?: string): DataConfidence | undefined {
  const allowed: DataConfidence[] = ["High", "Medium", "Low"];
  return allowed.find((item) => item.toLowerCase() === value?.trim().toLowerCase());
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

function positiveNumber(value: unknown, fallback: number) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
}

function clampNumber(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

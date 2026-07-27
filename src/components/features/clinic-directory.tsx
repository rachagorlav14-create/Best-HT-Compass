"use client";

import { useEffect, useMemo, useState } from "react";
import { Database, ExternalLink, Filter, Loader2, MapPin, Plus, SlidersHorizontal } from "lucide-react";

import { DataHonestyStrip, DisclaimerBanner } from "@/components/disclaimer-banner";
import { DataConfidenceBadge } from "@/components/features/visuals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { clinics, countries, indiaCities, procedureTypes, type Clinic } from "@/lib/data";
import { scoreClinic } from "@/lib/calculators";

type ClinicApiResponse = {
  clinics: Clinic[];
  total: number;
  updatedAt: string;
  stats: {
    totalClinics: number;
    indiaCitiesCovered: number;
    googleSynced: number;
    adminVerified: number;
    needsVerification: number;
  };
};

export function ClinicDirectory() {
  const [country, setCountry] = useState("India");
  const [city, setCity] = useState("Hyderabad");
  const [procedure, setProcedure] = useState("FUE");
  const [budget, setBudget] = useState(400000);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [shortlist, setShortlist] = useState<string[]>([]);
  const [records, setRecords] = useState<Clinic[]>(clinics);
  const [stats, setStats] = useState<ClinicApiResponse["stats"] | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      country,
      city,
      procedure,
      budget: String(budget),
      query,
      verifiedOnly: String(verifiedOnly),
    });

    fetch(`/api/clinics?${params.toString()}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load clinic directory.");
        return (await response.json()) as ClinicApiResponse;
      })
      .then((payload) => {
        setRecords(payload.clinics);
        setStats(payload.stats);
        setLastUpdated(payload.updatedAt);
        setError(null);
      })
      .catch((fetchError: Error) => {
        if (fetchError.name !== "AbortError") setError(fetchError.message);
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, [budget, city, country, procedure, query, verifiedOnly]);

  const filtered = useMemo(() => records, [records]);

  function toggleShortlist(id: string) {
    setShortlist((current) => (current.includes(id) ? current.filter((item) => item !== id) : current.length >= 5 ? current : [...current, id]));
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[0.36fr_1fr]">
      <Card className="h-fit">
        <CardHeader>
          <Badge variant="teal">Google Places ready</Badge>
          <CardTitle className="flex items-center gap-2">
            <Filter className="size-5 text-teal" />
            Clinic filters
          </CardTitle>
          <CardDescription>India-wide discovery backed by the local HT Compass database, Google Places sync, and admin imports.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="grid gap-2 text-sm text-muted-foreground">
            Search brand, clinic, city
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Eugenix, Hyderabad, DHI..." />
          </label>
          <label className="grid gap-2 text-sm text-muted-foreground">
            Country/region
            <Select value={country} onChange={(event) => setCountry(event.target.value)}>
              {countries.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </Select>
          </label>
          <label className="grid gap-2 text-sm text-muted-foreground">
            City
            <Select value={city} onChange={(event) => setCity(event.target.value)}>
              <option>All cities</option>
              {indiaCities.map((item) => (
                <option key={item}>{item}</option>
              ))}
              <option>Istanbul</option>
            </Select>
          </label>
          <label className="grid gap-2 text-sm text-muted-foreground">
            Procedure
            <Select value={procedure} onChange={(event) => setProcedure(event.target.value)}>
              <option>All procedures</option>
              {procedureTypes.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </Select>
          </label>
          <label className="grid gap-2 text-sm text-muted-foreground">
            Budget ceiling
            <Input type="number" value={budget} onChange={(event) => setBudget(Number(event.target.value))} />
          </label>
          <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm text-muted-foreground">
            <Checkbox checked={verifiedOnly} onChange={(event) => setVerifiedOnly(event.target.checked)} />
            Verified or Google synced only
          </label>
          <Button className="w-full" variant="outline">
            <Plus />
            Request clinic addition
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-5">
        <DisclaimerBanner />
        <DataHonestyStrip />
        <div className="grid gap-3 md:grid-cols-4">
          <Metric label="Clinic records" value={stats ? stats.totalClinics.toLocaleString() : "Loading"} />
          <Metric label="India cities" value={stats ? stats.indiaCitiesCovered.toLocaleString() : "Loading"} />
          <Metric label="Google synced" value={stats ? stats.googleSynced.toLocaleString() : "0"} />
          <Metric label="Admin verified" value={stats ? stats.adminVerified.toLocaleString() : "0"} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              {isLoading ? <Loader2 className="size-4 animate-spin text-teal" /> : <Database className="size-4 text-teal" />}
              {filtered.length} matching clinic profiles
            </p>
            <p className="text-xs text-muted-foreground">Shortlist {shortlist.length}/5 clinics for comparison.</p>
            {lastUpdated ? <p className="text-xs text-muted-foreground">Local database updated {new Date(lastUpdated).toLocaleString()}.</p> : null}
          </div>
          <Badge variant="gold">Do not treat sample data as a booking recommendation</Badge>
        </div>
        {error ? <p className="rounded-lg border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-100">{error}</p> : null}
        <div className="grid gap-4">
          {isLoading ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Loader2 className="mx-auto size-8 animate-spin text-teal" />
                <p className="mt-3 font-medium text-white">Loading clinic database</p>
                <p className="mt-1 text-sm text-muted-foreground">Reading local records, imports, and Google-synced entries.</p>
              </CardContent>
            </Card>
          ) : filtered.length ? (
            filtered.map((clinic) => (
              <ClinicCard key={clinic.id} clinic={clinic} matchScore={scoreClinic(clinic, city, budget, procedure)} shortlisted={shortlist.includes(clinic.id)} onToggle={() => toggleShortlist(clinic.id)} />
            ))
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <SlidersHorizontal className="mx-auto size-8 text-muted-foreground" />
                <p className="mt-3 font-medium text-white">No matching sample clinics</p>
                <p className="mt-1 text-sm text-muted-foreground">Try all cities, another procedure, or request a clinic addition.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function ClinicCard({ clinic, matchScore, shortlisted, onToggle }: { clinic: Clinic; matchScore: number; shortlisted: boolean; onToggle: () => void }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="grid gap-5 lg:grid-cols-[1fr_0.36fr]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={clinic.verificationStatus === "Needs verification" ? "amber" : "teal"}>{clinic.verificationStatus}</Badge>
              <DataConfidenceBadge confidence={clinic.dataConfidence} />
              <Badge variant="default">{clinic.reviewSource}</Badge>
            </div>
            <h3 className="mt-3 text-2xl font-semibold text-white">{clinic.name}</h3>
            <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="size-4 text-teal" />
              {clinic.branch} - {clinic.city}, {clinic.country}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {clinic.procedures.map((procedure) => (
                <Badge key={procedure} variant="teal">
                  {procedure}
                </Badge>
              ))}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <Metric label="Google rating" value={clinic.rating ? String(clinic.rating) : "Not synced"} />
              <Metric label="Review count" value={clinic.reviewCount ? clinic.reviewCount.toLocaleString() : "Not synced"} />
              <Metric label="Consultation fee" value={clinic.consultationFee} />
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <ListBlock title="Pros" items={clinic.pros} />
              <ListBlock title="Things to verify" items={clinic.cons} />
              <ListBlock title="Red flags" items={clinic.redFlags} />
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">Profile match</p>
            <p className="mt-2 text-4xl font-semibold text-white">{matchScore}</p>
            <p className="mt-1 text-xs text-muted-foreground">Transparent scoring from city, budget, procedure, verification, follow-up, and price clarity.</p>
            <div className="mt-4 space-y-2 text-xs text-muted-foreground">
              <p>Price per graft: sample ₹{clinic.priceLow}-₹{clinic.priceHigh}, needs verification</p>
              <p>Package range: sample ₹{clinic.packageLow.toLocaleString("en-IN")}-₹{clinic.packageHigh.toLocaleString("en-IN")}</p>
              <p>Last sync: {clinic.lastSynced}</p>
            </div>
            <div className="mt-4 grid gap-2">
              <Button variant={shortlisted ? "secondary" : "default"} onClick={onToggle}>
                {shortlisted ? "Shortlisted" : "Shortlist"}
              </Button>
              <Button variant="outline">
                <ExternalLink />
                Profile placeholder
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}

function ListBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
      <p className="text-sm font-semibold text-white">{title}</p>
      <ul className="mt-2 space-y-1 text-xs leading-5 text-muted-foreground">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

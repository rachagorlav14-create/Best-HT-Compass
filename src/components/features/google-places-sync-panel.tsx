"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, DatabaseZap, ExternalLink, FileSpreadsheet, Loader2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { googlePlaceKeywords } from "@/lib/data";
import type { GooglePlacesSyncResponse } from "@/lib/google-places";

export function GooglePlacesSyncPanel() {
  const [country, setCountry] = useState("India");
  const [city, setCity] = useState("Hyderabad");
  const [keyword, setKeyword] = useState(googlePlaceKeywords[0]);
  const [result, setResult] = useState<GooglePlacesSyncResponse | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [persist, setPersist] = useState(false);

  async function runSync() {
    setIsSyncing(true);
    setResult(null);

    try {
      const response = await fetch("/api/google-places/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ country, city, keyword, maxResultCount: 8, persist }),
      });
      const payload = (await response.json()) as GooglePlacesSyncResponse;
      setResult(payload);
    } catch {
      setResult({
        ok: false,
        configured: true,
        error: "NETWORK_OR_ROUTE_ERROR",
        message: "Could not reach the local Google Places sync route. Confirm the Next.js server is running.",
      });
    } finally {
      setIsSyncing(false);
    }
  }

  const statusBadge = result?.ok ? "Google Places synced" : result?.configured === false ? "API key missing" : "Ready to sync";

  return (
    <Card>
      <CardHeader>
        <Badge variant={result?.ok ? "emerald" : result?.configured === false ? "amber" : "teal"}>{statusBadge}</Badge>
        <CardTitle className="flex items-center gap-2">
          <DatabaseZap className="size-5 text-gold" />
          Google Places sync
        </CardTitle>
        <CardDescription>
          Searches Google Places Text Search and imports only returned fields for admin review. Clinic prices, surgeon quality, and outcomes are never inferred from Google data.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="grid gap-2 text-sm text-muted-foreground">
            Country
            <Input value={country} onChange={(event) => setCountry(event.target.value)} />
          </label>
          <label className="grid gap-2 text-sm text-muted-foreground">
            City
            <Input value={city} onChange={(event) => setCity(event.target.value)} />
          </label>
          <label className="grid gap-2 text-sm text-muted-foreground">
            Keyword
            <Select value={keyword} onChange={(event) => setKeyword(event.target.value)}>
              {googlePlaceKeywords.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </Select>
          </label>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm leading-6 text-muted-foreground">
          <p className="font-medium text-white">Sync status</p>
          <p className="mt-1">
            {result
              ? result.message
              : "Google data is not synced yet in this session. Add GOOGLE_PLACES_API_KEY, restart the server, then run sync."}
          </p>
          {result?.query ? <p className="mt-2 text-xs text-muted-foreground">Query: {result.query}</p> : null}
        </div>

        <label className="flex items-start gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-3 text-sm text-muted-foreground">
          <Checkbox checked={persist} onChange={(event) => setPersist(event.target.checked)} />
          <span>
            Save returned Google Places records to the local HT Compass database after this admin review session.
            <span className="mt-1 block text-xs text-muted-foreground">Saved records remain labeled as Google Places synced and still need manual verification for prices, doctors, and outcomes.</span>
          </span>
        </label>

        {result && !result.ok ? (
          <div className="rounded-2xl border border-amber-300/20 bg-amber-300/10 p-4">
            <div className="flex gap-3">
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-200" />
              <div>
                <p className="text-sm font-semibold text-amber-100">{result.error}</p>
                <p className="mt-1 text-sm leading-6 text-amber-50/80">{result.message}</p>
                {result.configured === false ? (
                  <ol className="mt-3 list-decimal space-y-1 pl-4 text-sm leading-6 text-amber-50/80">
                    {result.setup.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {result?.ok ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="emerald">{result.resultCount} Google result{result.resultCount === 1 ? "" : "s"}</Badge>
              <Badge variant="teal">Data confidence: Medium</Badge>
              <Badge variant="gold">Admin review required</Badge>
              {result.persisted ? <Badge variant="emerald">Saved to local DB: {result.persisted.imported}</Badge> : null}
            </div>
            <div className="grid gap-3">
              {result.places.map((place) => (
                <div key={place.placeId} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">{place.name}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{place.address}</p>
                    </div>
                    <Badge variant="emerald">Google Places synced</Badge>
                  </div>
                  <div className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-3">
                    <SyncField label="Rating" value={place.rating ? String(place.rating) : "Not returned"} />
                    <SyncField label="Reviews" value={place.reviewCount ? place.reviewCount.toLocaleString() : "Not returned"} />
                    <SyncField label="Phone" value={place.phone ?? "Not returned"} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {place.website ? (
                      <a className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white hover:bg-white/[0.08]" href={place.website} target="_blank" rel="noreferrer">
                        <ExternalLink className="size-4" />
                        Website
                      </a>
                    ) : null}
                    {place.googleMapsUrl ? (
                      <a className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white hover:bg-white/[0.08]" href={place.googleMapsUrl} target="_blank" rel="noreferrer">
                        <ExternalLink className="size-4" />
                        Maps
                      </a>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={runSync} disabled={isSyncing}>
            {isSyncing ? <Loader2 className="animate-spin" /> : <DatabaseZap />}
            {isSyncing ? "Syncing..." : "Run Google sync"}
          </Button>
          <Button variant="outline">
            <FileSpreadsheet />
            Use CSV import below
          </Button>
        </div>

        <div className="flex gap-2 rounded-xl border border-emerald/20 bg-emerald/10 p-3 text-xs leading-5 text-emerald">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          Synced results should be persisted to clinic_locations, clinic_reviews, and api_sync_logs only after admin review.
        </div>
      </CardContent>
    </Card>
  );
}

function SyncField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/20 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-medium text-white">{value}</p>
    </div>
  );
}

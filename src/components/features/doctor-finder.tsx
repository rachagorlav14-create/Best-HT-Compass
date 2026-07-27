"use client";

import { useEffect, useState } from "react";
import { Loader2, Search, ShieldCheck, Stethoscope } from "lucide-react";

import { DisclaimerBanner } from "@/components/disclaimer-banner";
import { DataConfidenceBadge } from "@/components/features/visuals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { doctorProfiles } from "@/lib/data";

type DoctorProfile = (typeof doctorProfiles)[number];

export function DoctorFinder() {
  const [query, setQuery] = useState("");
  const [records, setRecords] = useState<DoctorProfile[]>(doctorProfiles);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ query });
    fetch(`/api/doctors?${params.toString()}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load doctor directory.");
        return (await response.json()) as { doctors: DoctorProfile[]; total: number; updatedAt: string };
      })
      .then((payload) => {
        setRecords(payload.doctors);
        setError(null);
      })
      .catch((fetchError: Error) => {
        if (fetchError.name !== "AbortError") setError(fetchError.message);
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, [query]);

  return (
    <div className="space-y-5">
      <DisclaimerBanner />
      <Card>
        <CardHeader>
          <Badge variant="gold">No doctor ranking without verification</Badge>
          <CardTitle className="flex items-center gap-2">
            <Stethoscope className="size-5 text-teal" />
            Doctor finder
          </CardTitle>
          <CardDescription>
            Reputation indicators are based on available verified data, review quality, experience, transparent results, and admin verification.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-10" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search doctor, clinic, city, technique" />
          </div>
          <Button variant="outline">Request doctor verification</Button>
        </CardContent>
      </Card>

      {error ? <p className="rounded-lg border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-100">{error}</p> : null}

      <div className="grid gap-4 lg:grid-cols-3">
        {isLoading ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Loader2 className="mx-auto size-8 animate-spin text-teal" />
              <p className="mt-3 font-medium text-white">Loading doctor records</p>
              <p className="mt-1 text-sm text-muted-foreground">Reading local directory and admin imports.</p>
            </CardContent>
          </Card>
        ) : null}
        {!isLoading && records.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Search className="mx-auto size-8 text-muted-foreground" />
              <p className="mt-3 font-medium text-white">No matching doctor records</p>
              <p className="mt-1 text-sm text-muted-foreground">Try a city, clinic name, or technique. Admin can add verified doctor records later.</p>
            </CardContent>
          </Card>
        ) : null}
        {records.map((doctor) => (
          <Card key={doctor.id}>
            <CardHeader>
              <div className="flex flex-wrap gap-2">
                <Badge variant={doctor.verification === "Needs verification" ? "amber" : "default"}>{doctor.verification}</Badge>
                <DataConfidenceBadge confidence={doctor.confidence as "Low" | "Medium" | "High"} />
              </div>
              <CardTitle>{doctor.name}</CardTitle>
              <CardDescription>
                {doctor.clinic} - {doctor.city}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Info label="Qualification" value={doctor.qualification} />
              <Info label="Years experience" value={doctor.yearsExperience} />
              <Info label="Surgeon involvement" value={doctor.involvement} />
              <div className="flex flex-wrap gap-2">
                {doctor.techniques.map((technique) => (
                  <Badge key={technique} variant="teal">
                    {technique}
                  </Badge>
                ))}
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm leading-6 text-muted-foreground">{doctor.reputation}</div>
              <Button variant="outline" className="w-full">
                <ShieldCheck />
                Verify source links
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm text-white">{value}</p>
    </div>
  );
}

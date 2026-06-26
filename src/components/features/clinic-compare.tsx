"use client";

import { useMemo, useState } from "react";
import { Columns3 } from "lucide-react";

import { DisclaimerBanner } from "@/components/disclaimer-banner";
import { DataConfidenceBadge } from "@/components/features/visuals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { clinics } from "@/lib/data";
import { scoreClinic } from "@/lib/calculators";

export function ClinicCompare() {
  const [selected, setSelected] = useState<string[]>(clinics.slice(0, 3).map((clinic) => clinic.id));
  const rows = useMemo(() => clinics.filter((clinic) => selected.includes(clinic.id)).slice(0, 5), [selected]);

  function toggle(id: string) {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : current.length >= 5 ? current : [...current, id]));
  }

  return (
    <div className="space-y-5">
      <DisclaimerBanner />
      <Card>
        <CardHeader>
          <Badge variant="teal">Compare 2-5 clinics</Badge>
          <CardTitle className="flex items-center gap-2">
            <Columns3 className="size-5 text-teal" />
            Clinic comparison
          </CardTitle>
          <CardDescription>Comparison uses clearly labeled sample data. Verify every price, review, workflow, and package detail before booking.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {clinics.map((clinic) => (
            <label key={clinic.id} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm text-muted-foreground">
              <Checkbox checked={selected.includes(clinic.id)} onChange={() => toggle(clinic.id)} />
              <span>
                <span className="block font-medium text-white">{clinic.name}</span>
                <span>{clinic.city}</span>
              </span>
            </label>
          ))}
        </CardContent>
      </Card>

      {rows.length < 2 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">Select at least two clinics to compare.</CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[980px] border-collapse bg-black/20 text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.04] text-muted-foreground">
                <th className="p-4">Criteria</th>
                {rows.map((clinic) => (
                  <th key={clinic.id} className="p-4 text-white">
                    {clinic.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <CompareRow label="Estimated price">
                {rows.map((clinic) => (
                  <td key={clinic.id} className="p-4">
                    Sample ₹{clinic.packageLow.toLocaleString("en-IN")}-₹{clinic.packageHigh.toLocaleString("en-IN")}
                  </td>
                ))}
              </CompareRow>
              <CompareRow label="City / country">
                {rows.map((clinic) => (
                  <td key={clinic.id} className="p-4">
                    {clinic.city}, {clinic.country}
                  </td>
                ))}
              </CompareRow>
              <CompareRow label="Google rating">
                {rows.map((clinic) => (
                  <td key={clinic.id} className="p-4">
                    {clinic.rating ?? "Not synced"}
                  </td>
                ))}
              </CompareRow>
              <CompareRow label="Review count">
                {rows.map((clinic) => (
                  <td key={clinic.id} className="p-4">
                    {clinic.reviewCount ?? "Not synced"}
                  </td>
                ))}
              </CompareRow>
              <CompareRow label="Doctor involvement">
                {rows.map((clinic) => (
                  <td key={clinic.id} className="p-4">
                    {clinic.workflow}
                  </td>
                ))}
              </CompareRow>
              <CompareRow label="Technique">
                {rows.map((clinic) => (
                  <td key={clinic.id} className="p-4">
                    {clinic.procedures.join(", ")}
                  </td>
                ))}
              </CompareRow>
              <CompareRow label="Follow-up support">
                {rows.map((clinic) => (
                  <td key={clinic.id} className="p-4">
                    {clinic.followUp}
                  </td>
                ))}
              </CompareRow>
              <CompareRow label="Data confidence">
                {rows.map((clinic) => (
                  <td key={clinic.id} className="p-4">
                    <DataConfidenceBadge confidence={clinic.dataConfidence} />
                  </td>
                ))}
              </CompareRow>
              <CompareRow label="Profile match score">
                {rows.map((clinic) => (
                  <td key={clinic.id} className="p-4 text-lg font-semibold text-white">
                    {scoreClinic(clinic, "Hyderabad", 400000, "FUE")}
                  </td>
                ))}
              </CompareRow>
              <CompareRow label="Why matched">
                {rows.map((clinic) => (
                  <td key={clinic.id} className="p-4">
                    City, budget, procedure, verification, follow-up, and price clarity are scored transparently.
                  </td>
                ))}
              </CompareRow>
              <CompareRow label="Things to verify">
                {rows.map((clinic) => (
                  <td key={clinic.id} className="p-4">
                    {clinic.cons.join("; ")}
                  </td>
                ))}
              </CompareRow>
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Button variant="secondary">Save comparison placeholder</Button>
        <Button variant="outline">Download planning report placeholder</Button>
      </div>
    </div>
  );
}

function CompareRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <tr className="border-b border-white/10 text-muted-foreground">
      <th className="w-52 bg-white/[0.025] p-4 font-medium text-white">{label}</th>
      {children}
    </tr>
  );
}

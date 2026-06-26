"use client";

import { useMemo, useState } from "react";
import { IndianRupee, Plane, PlusCircle } from "lucide-react";

import { DisclaimerBanner } from "@/components/disclaimer-banner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { clinics, procedureTypes } from "@/lib/data";
import { estimateCost } from "@/lib/calculators";
import { formatCurrencyINR } from "@/lib/utils";

export function CostEstimator() {
  const [clinicId, setClinicId] = useState(clinics[0].id);
  const [procedure, setProcedure] = useState("FUE");
  const [grafts, setGrafts] = useState(3800);
  const [addOns, setAddOns] = useState(35000);
  const [travel, setTravel] = useState(45000);
  const clinic = clinics.find((item) => item.id === clinicId) ?? clinics[0];

  const estimate = useMemo(() => estimateCost(grafts, clinic.priceLow, clinic.priceHigh, addOns, travel), [addOns, clinic.priceHigh, clinic.priceLow, grafts, travel]);

  return (
    <div className="grid gap-5 xl:grid-cols-[0.8fr_1fr]">
      <Card>
        <CardHeader>
          <Badge variant="gold">Approximate budget model</Badge>
          <CardTitle>Cost estimator</CardTitle>
          <CardDescription>Estimate clinic, procedure, graft, add-on, medicine, travel, hotel, and follow-up budgets.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="grid gap-2 text-sm text-muted-foreground">
            Clinic
            <Select value={clinicId} onChange={(event) => setClinicId(event.target.value)}>
              {clinics.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} - {item.city}
                </option>
              ))}
            </Select>
          </label>
          <label className="grid gap-2 text-sm text-muted-foreground">
            Procedure type
            <Select value={procedure} onChange={(event) => setProcedure(event.target.value)}>
              {procedureTypes.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </Select>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm text-muted-foreground">
              Graft estimate
              <Input type="number" value={grafts} onChange={(event) => setGrafts(Number(event.target.value))} />
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              PRP/GFC, tests, medicines
              <Input type="number" value={addOns} onChange={(event) => setAddOns(Number(event.target.value))} />
            </label>
          </div>
          <label className="grid gap-2 text-sm text-muted-foreground">
            Travel, hotel, follow-up
            <Input type="number" value={travel} onChange={(event) => setTravel(Number(event.target.value))} />
          </label>
          <DisclaimerBanner />
        </CardContent>
      </Card>

      <div className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <IndianRupee className="size-5 text-gold" />
              Estimated budget range
            </CardTitle>
            <CardDescription>
              Based on {clinic.name}&apos;s sample pricing labels for {procedure}. This is not final billing.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3">
            <BudgetCard label="Low estimate" value={formatCurrencyINR(estimate.low)} />
            <BudgetCard label="Practical estimate" value={formatCurrencyINR(estimate.practical)} featured />
            <BudgetCard label="High estimate" value={formatCurrencyINR(estimate.high)} />
          </CardContent>
        </Card>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PlusCircle className="size-5 text-teal" />
                Add-ons included
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 text-sm text-muted-foreground">
              {["PRP/GFC add-ons", "Medicines", "Blood tests", "Consultation fee", "Follow-up visits"].map((item) => (
                <div key={item} className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                  {item}
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plane className="size-5 text-sky-300" />
                Travel budget
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 text-sm text-muted-foreground">
              {["Flights/trains", "Hotel", "Local transport", "Companion stay", "Follow-up travel"].map((item) => (
                <div key={item} className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                  {item}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
        <p className="rounded-2xl border border-amber-300/20 bg-amber-300/10 p-4 text-sm leading-6 text-amber-50/80">
          Your estimated graft range: {grafts.toLocaleString()}. Based on this clinic&apos;s approximate sample pricing, expected cost may be {formatCurrencyINR(estimate.low)}-
          {formatCurrencyINR(estimate.high)}. Final quote may vary after consultation.
        </p>
        <Button variant="secondary">Save cost estimate placeholder</Button>
      </div>
    </div>
  );
}

function BudgetCard({ label, value, featured = false }: { label: string; value: string; featured?: boolean }) {
  return (
    <div className={featured ? "rounded-2xl border border-gold/30 bg-gold/10 p-5 shadow-gold" : "rounded-2xl border border-white/10 bg-white/[0.04] p-5"}>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}

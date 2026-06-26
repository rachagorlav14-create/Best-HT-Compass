"use client";

import { useState } from "react";
import { Calculator, HelpCircle } from "lucide-react";

import { DisclaimerBanner } from "@/components/disclaimer-banner";
import { HeadMap, ProgressRing, WarningNote } from "@/components/features/visuals";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { estimateGrafts, type GraftInput } from "@/lib/calculators";

const defaultInput: GraftInput = {
  gender: "Male",
  age: 34,
  durationYears: 6,
  familyHistory: true,
  hairline: 3,
  temple: 3,
  frontal: 2,
  midScalp: 2,
  crown: 2,
  diffuse: false,
  donorQuality: "Medium",
  hairThickness: "Medium",
  desiredDensity: "Balanced",
  previousHt: false,
};

export function GraftCalculator() {
  const [input, setInput] = useState<GraftInput>(defaultInput);
  const result = estimateGrafts(input);

  function update<K extends keyof GraftInput>(key: K, value: GraftInput[K]) {
    setInput((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
      <Card>
        <CardHeader>
          <Badge variant="teal">Rule-based calculator</Badge>
          <CardTitle>Estimate graft ranges by area</CardTitle>
          <CardDescription>Use severity, donor quality, hair thickness, and density goals to create low, practical, and high-density planning ranges.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="grid gap-2 text-sm text-muted-foreground">
              Gender
              <Select value={input.gender} onChange={(event) => update("gender", event.target.value as GraftInput["gender"])}>
                <option>Male</option>
                <option>Female</option>
              </Select>
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              Age
              <Input type="number" value={input.age} onChange={(event) => update("age", Number(event.target.value))} />
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              Duration years
              <Input type="number" value={input.durationYears} onChange={(event) => update("durationYears", Number(event.target.value))} />
            </label>
          </div>
          {(["hairline", "temple", "frontal", "midScalp", "crown"] as const).map((key) => (
            <label key={key} className="grid gap-2">
              <div className="flex items-center justify-between text-sm">
                <span className="capitalize text-muted-foreground">{key.replace(/([A-Z])/g, " $1")}</span>
                <span className="rounded-full bg-white/[0.06] px-2 py-1 text-xs text-white">{input[key]}/4</span>
              </div>
              <input className="accent-teal" type="range" min={0} max={4} value={input[key]} onChange={(event) => update(key, Number(event.target.value))} />
            </label>
          ))}
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="grid gap-2 text-sm text-muted-foreground">
              Donor quality
              <Select value={input.donorQuality} onChange={(event) => update("donorQuality", event.target.value as GraftInput["donorQuality"])}>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </Select>
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              Hair thickness
              <Select value={input.hairThickness} onChange={(event) => update("hairThickness", event.target.value as GraftInput["hairThickness"])}>
                <option>Fine</option>
                <option>Medium</option>
                <option>Thick</option>
              </Select>
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              Density goal
              <Select value={input.desiredDensity} onChange={(event) => update("desiredDensity", event.target.value as GraftInput["desiredDensity"])}>
                <option>Conservative</option>
                <option>Balanced</option>
                <option>High</option>
              </Select>
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <Checkbox checked={input.familyHistory} onChange={(event) => update("familyHistory", event.target.checked)} />
              Family history
            </label>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <Checkbox checked={input.diffuse} onChange={(event) => update("diffuse", event.target.checked)} />
              Diffuse thinning
            </label>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <Checkbox checked={input.previousHt} onChange={(event) => update("previousHt", event.target.checked)} />
              Previous HT
            </label>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-5">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <Badge variant="gold">Needs doctor confirmation</Badge>
                <CardTitle className="mt-3">{result.stage}</CardTitle>
                <CardDescription>
                  Low {result.min.toLocaleString()} - practical {result.practical.toLocaleString()} - high {result.high.toLocaleString()} grafts
                </CardDescription>
              </div>
              <ProgressRing value={result.confidence === "Medium" ? 66 : 42} label={`${result.confidence} confidence`} />
            </div>
          </CardHeader>
          <CardContent className="grid gap-5 lg:grid-cols-[0.8fr_1fr]">
            <HeadMap active="Area split" compact />
            <div className="space-y-3">
              {result.split.map((item) => (
                <div key={item.label} className="rounded-xl border border-white/10 bg-white/[0.045] p-3">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">{item.label}</span>
                    <span className="font-semibold text-white">
                      {item.low.toLocaleString()}-{item.high.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="size-5 text-gold" />
              Plan variations
            </CardTitle>
            <CardDescription>{result.sessionSuggestion}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            {[
              ["Low-density plan", result.min],
              ["Moderate-density plan", result.practical],
              ["High-density plan", result.high],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-2 text-2xl font-semibold text-white">{Number(value).toLocaleString()}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <DisclaimerBanner />
        <WarningNote>{result.donorWarning}</WarningNote>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="size-5 text-teal" />
              Questions to ask surgeon
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            {result.nextQuestions.map((question) => (
              <div key={question} className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm text-muted-foreground">
                {question}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

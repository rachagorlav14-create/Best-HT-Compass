"use client";

import { useMemo, useState } from "react";
import { Brain, Download, RefreshCcw, Sparkles } from "lucide-react";

import { DisclaimerBanner } from "@/components/disclaimer-banner";
import { HeadMap, ProgressRing, WarningNote } from "@/components/features/visuals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SAFETY_DISCLAIMER } from "@/lib/data";
import { estimateGrafts, type GraftInput, type GraftResult } from "@/lib/calculators";
import { assessmentSchema } from "@/lib/schemas";

const severityFields = [
  ["hairline", "Hairline recession"],
  ["temple", "Temple recession"],
  ["frontal", "Frontal thinning"],
  ["midScalp", "Mid-scalp thinning"],
  ["crown", "Crown bald area"],
] as const;

type Draft = {
  gender: "Male" | "Female";
  age: number;
  durationYears: number;
  familyHistory: boolean;
  diffuse: boolean;
  hairline: number;
  temple: number;
  frontal: number;
  midScalp: number;
  crown: number;
  donorQuality: "Low" | "Medium" | "High";
  hairThickness: "Fine" | "Medium" | "Thick";
  desiredDensity: "Conservative" | "Balanced" | "High";
  previousHt: boolean;
};

const initialDraft: Draft = {
  gender: "Male",
  age: 32,
  durationYears: 5,
  familyHistory: true,
  diffuse: false,
  hairline: 3,
  temple: 3,
  frontal: 2,
  midScalp: 2,
  crown: 2,
  donorQuality: "Medium",
  hairThickness: "Medium",
  desiredDensity: "Balanced",
  previousHt: false,
};

export function AssessmentFlow() {
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [result, setResult] = useState<GraftResult>(() => estimateGrafts(initialDraft));
  const [error, setError] = useState<string | null>(null);

  const confidenceValue = useMemo(() => (result.confidence === "High" ? 84 : result.confidence === "Medium" ? 66 : 42), [result.confidence]);

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function runAssessment() {
    const parsed = assessmentSchema.safeParse(draft);
    if (!parsed.success) {
      setError("Please check the assessment inputs before generating a plan.");
      return;
    }

    setError(null);
    const input: GraftInput = {
      gender: draft.gender,
      age: Number(draft.age),
      durationYears: Number(draft.durationYears),
      familyHistory: draft.familyHistory,
      hairline: Number(draft.hairline),
      temple: Number(draft.temple),
      frontal: Number(draft.frontal),
      midScalp: Number(draft.midScalp),
      crown: Number(draft.crown),
      diffuse: draft.diffuse,
      donorQuality: draft.donorQuality,
      hairThickness: draft.hairThickness,
      desiredDensity: draft.desiredDensity,
      previousHt: draft.previousHt,
    };
    setResult(estimateGrafts(input));
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
      <Card>
        <CardHeader>
          <Badge variant="teal">Demo engine</Badge>
          <CardTitle>Free preliminary assessment</CardTitle>
          <CardDescription>
            Demo estimate based on uploaded views and user-selected severity. Connect OpenAI Vision, Google Vertex AI, or a custom model for real image analysis.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="grid gap-2 text-sm text-muted-foreground">
              Gender
              <Select value={draft.gender} onChange={(event) => update("gender", event.target.value as Draft["gender"])}>
                <option>Male</option>
                <option>Female</option>
              </Select>
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              Age
              <Input type="number" value={draft.age} onChange={(event) => update("age", Number(event.target.value))} />
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              Hair loss years
              <Input type="number" value={draft.durationYears} onChange={(event) => update("durationYears", Number(event.target.value))} />
            </label>
          </div>

          <div className="grid gap-4">
            {severityFields.map(([key, label]) => (
              <label key={key} className="grid gap-2">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="rounded-full bg-white/[0.06] px-2 py-1 text-xs text-white">{draft[key]}/4</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={4}
                  value={draft[key]}
                  onChange={(event) => update(key, Number(event.target.value) as Draft[typeof key])}
                  className="accent-teal"
                />
              </label>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="grid gap-2 text-sm text-muted-foreground">
              Donor quality
              <Select value={draft.donorQuality} onChange={(event) => update("donorQuality", event.target.value as Draft["donorQuality"])}>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </Select>
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              Hair thickness
              <Select value={draft.hairThickness} onChange={(event) => update("hairThickness", event.target.value as Draft["hairThickness"])}>
                <option>Fine</option>
                <option>Medium</option>
                <option>Thick</option>
              </Select>
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              Desired density
              <Select value={draft.desiredDensity} onChange={(event) => update("desiredDensity", event.target.value as Draft["desiredDensity"])}>
                <option>Conservative</option>
                <option>Balanced</option>
                <option>High</option>
              </Select>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <Checkbox checked={draft.familyHistory} onChange={(event) => update("familyHistory", event.target.checked)} />
              Family history
            </label>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <Checkbox checked={draft.diffuse} onChange={(event) => update("diffuse", event.target.checked)} />
              Diffuse thinning
            </label>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <Checkbox checked={draft.previousHt} onChange={(event) => update("previousHt", event.target.checked)} />
              Previous HT
            </label>
          </div>

          {error ? <p className="rounded-lg border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-100">{error}</p> : null}

          <div className="flex flex-wrap gap-3">
            <Button onClick={runAssessment}>
              <Sparkles />
              Generate estimate
            </Button>
            <Button variant="outline" onClick={() => setDraft(initialDraft)}>
              <RefreshCcw />
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-5">
        <Card className="overflow-hidden">
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <Badge variant="gold">Needs doctor confirmation</Badge>
                <CardTitle className="mt-3">{result.stage}</CardTitle>
                <CardDescription>
                  Approximate graft requirement: {result.min.toLocaleString()}-{result.high.toLocaleString()} grafts. Practical model:{" "}
                  {result.practical.toLocaleString()} grafts.
                </CardDescription>
              </div>
              <ProgressRing value={confidenceValue} label={`${result.confidence} confidence`} tone="gold" />
            </div>
          </CardHeader>
          <CardContent className="grid gap-5 lg:grid-cols-[0.9fr_1fr]">
            <HeadMap active="Result preview" />
            <div className="space-y-3">
              {result.split.map((area) => (
                <div key={area.label} className="rounded-xl border border-white/10 bg-white/[0.045] p-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-muted-foreground">{area.label}</span>
                    <span className="text-sm font-semibold text-white">
                      {area.low.toLocaleString()}-{area.high.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
              <WarningNote>{result.donorWarning}</WarningNote>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="size-5 text-teal" />
              Suggested next steps
            </CardTitle>
            <CardDescription>{result.sessionSuggestion}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {result.nextQuestions.map((question) => (
              <div key={question} className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm text-muted-foreground">
                {question}
              </div>
            ))}
            <DisclaimerBanner compact />
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary">
                <Download />
                Save report placeholder
              </Button>
              <Button variant="outline">Create free profile</Button>
            </div>
            <p className="text-xs leading-5 text-muted-foreground">{SAFETY_DISCLAIMER}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Brain, CheckCircle2, ClipboardList, Download, RefreshCcw, ShieldCheck, Sparkles } from "lucide-react";

import { DisclaimerBanner } from "@/components/disclaimer-banner";
import { HeadMap, ProgressRing, WarningNote } from "@/components/features/visuals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SAFETY_DISCLAIMER } from "@/lib/data";
import {
  analyzeHairReadiness,
  estimateGrafts,
  type ExpectationStyle,
  type GraftInput,
  type GraftResult,
  type LossSpeed,
  type MedicationStatus,
} from "@/lib/calculators";
import { assessmentSchema } from "@/lib/schemas";

const severityFields = [
  ["hairline", "Hairline recession"],
  ["temple", "Temple recession"],
  ["frontal", "Frontal thinning"],
  ["midScalp", "Mid-scalp thinning"],
  ["crown", "Crown bald area"],
] as const;

const lossSpeedOptions: LossSpeed[] = ["Slow / stable", "Still progressing", "Sudden shedding"];
const medicationOptions: MedicationStatus[] = ["Not tried", "Doctor-prescribed, under 6 months", "Stable 6+ months", "Stopped / side effects"];
const expectationOptions: ExpectationStyle[] = ["Natural conservative", "Maximum density", "Crown first", "Repair previous HT"];
const readinessFlags: { key: "patchyLoss" | "scalpSymptoms" | "medicalTrigger" | "clinicPressure"; label: string }[] = [
  { key: "patchyLoss", label: "Patchy or circular hair loss" },
  { key: "scalpSymptoms", label: "Pain, burning, scaling, pus, or heavy itch" },
  { key: "medicalTrigger", label: "Recent illness, stress, weight loss, new medicine, thyroid/iron concern" },
  { key: "clinicPressure", label: "Clinic is pushing discount, same-day booking, or vague surgeon role" },
];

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
  lossSpeed: LossSpeed;
  patchyLoss: boolean;
  scalpSymptoms: boolean;
  medicalTrigger: boolean;
  medicationStatus: MedicationStatus;
  expectationStyle: ExpectationStyle;
  clinicPressure: boolean;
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
  lossSpeed: "Still progressing",
  patchyLoss: false,
  scalpSymptoms: false,
  medicalTrigger: false,
  medicationStatus: "Not tried",
  expectationStyle: "Natural conservative",
  clinicPressure: false,
};

export function AssessmentFlow() {
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [result, setResult] = useState<GraftResult>(() => estimateGrafts(initialDraft));
  const [error, setError] = useState<string | null>(null);

  const confidenceValue = useMemo(() => (result.confidence === "High" ? 84 : result.confidence === "Medium" ? 66 : 42), [result.confidence]);
  const readiness = useMemo(
    () =>
      analyzeHairReadiness({
        age: draft.age,
        durationYears: draft.durationYears,
        familyHistory: draft.familyHistory,
        diffuse: draft.diffuse,
        donorQuality: draft.donorQuality,
        previousHt: draft.previousHt,
        lossSpeed: draft.lossSpeed,
        patchyLoss: draft.patchyLoss,
        scalpSymptoms: draft.scalpSymptoms,
        medicalTrigger: draft.medicalTrigger,
        medicationStatus: draft.medicationStatus,
        expectationStyle: draft.expectationStyle,
        clinicPressure: draft.clinicPressure,
      }),
    [draft],
  );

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

          <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-4">
            <div className="mb-4 flex items-center gap-2">
              <ClipboardList className="size-4 text-gold" />
              <p className="text-sm font-semibold text-white">Human readiness questions</p>
            </div>
            <div className="grid gap-3 2xl:grid-cols-3">
              <label className="grid gap-2 text-sm text-muted-foreground">
                Loss speed
                <Select value={draft.lossSpeed} onChange={(event) => update("lossSpeed", event.target.value as LossSpeed)}>
                  {lossSpeedOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </Select>
              </label>
              <label className="grid gap-2 text-sm text-muted-foreground">
                Medication history
                <Select value={draft.medicationStatus} onChange={(event) => update("medicationStatus", event.target.value as MedicationStatus)}>
                  {medicationOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </Select>
              </label>
              <label className="grid gap-2 text-sm text-muted-foreground">
                Main expectation
                <Select value={draft.expectationStyle} onChange={(event) => update("expectationStyle", event.target.value as ExpectationStyle)}>
                  {expectationOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </Select>
              </label>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {readinessFlags.map(({ key, label }) => (
                <label key={key} className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/15 p-3 text-sm text-muted-foreground">
                  <Checkbox checked={draft[key]} onChange={(event) => update(key, event.target.checked)} />
                  {label}
                </label>
              ))}
            </div>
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
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <Badge variant={readiness.status === "Dermatologist first" ? "red" : readiness.status === "Stabilize before HT" ? "amber" : "teal"}>Human readiness</Badge>
                <CardTitle className="mt-3">{readiness.status}</CardTitle>
                <CardDescription>{readiness.summary}</CardDescription>
              </div>
              <ProgressRing value={readiness.score} label={`${readiness.score}/100`} tone={readiness.score < 55 ? "red" : readiness.score < 76 ? "amber" : "teal"} />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {readiness.redFlags.length ? (
              <div className="rounded-2xl border border-red-400/25 bg-red-500/10 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-red-100">
                  <AlertTriangle className="size-4" />
                  Diagnose before booking
                </div>
                <Checklist items={readiness.redFlags} tone="red" />
              </div>
            ) : (
              <div className="rounded-2xl border border-emerald/20 bg-emerald/10 p-4 text-sm text-emerald">
                No urgent diagnostic blocker was selected. Still confirm with a qualified doctor before surgery.
              </div>
            )}
            <div className="grid gap-4 lg:grid-cols-2">
              <DecisionList title="First checks to complete" icon={CheckCircle2} items={readiness.priorityChecks} />
              <DecisionList title="Medical stabilization" icon={Brain} items={readiness.medicalSteps} />
            </div>
            <DecisionList title="Clinic questions before payment" icon={ShieldCheck} items={readiness.clinicQuestions} />
          </CardContent>
        </Card>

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

function DecisionList({ title, icon: Icon, items }: { title: string; icon: React.ComponentType<{ className?: string }>; items: string[] }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-white">
        <Icon className="size-4 text-teal" />
        {title}
      </div>
      <Checklist items={items} />
    </div>
  );
}

function Checklist({ items, tone = "default" }: { items: string[]; tone?: "default" | "red" }) {
  return (
    <ul className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground">
      {items.map((item) => (
        <li key={item} className={tone === "red" ? "text-red-50/85" : undefined}>
          {item}
        </li>
      ))}
    </ul>
  );
}

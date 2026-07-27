"use client";

import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  CalendarCheck,
  ClipboardCheck,
  DatabaseZap,
  Download,
  FileSpreadsheet,
  Globe2,
  HeartPulse,
  Loader2,
  Pill,
  Rotate3D,
  ShieldCheck,
} from "lucide-react";

import { DisclaimerBanner, DataHonestyStrip } from "@/components/disclaimer-banner";
import { HeadMap, MapDisclaimer, StageIllustration, TrustChecklist, WarningNote } from "@/components/features/visuals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { GooglePlacesSyncPanel } from "@/components/features/google-places-sync-panel";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  SAFETY_DISCLAIMER,
  adminModules,
  alertSymptoms,
  baldnessStages,
  mapViews,
  medications,
  preOpTimeline,
  recoveryTimeline,
  learnArticles,
} from "@/lib/data";
import { estimateGrafts } from "@/lib/calculators";
import { medicationSchema } from "@/lib/schemas";

export function BaldnessView360() {
  const [active, setActive] = useState(mapViews[0].view);
  const current = mapViews.find((view) => view.view === active) ?? mapViews[0];

  return (
    <div className="grid gap-5 xl:grid-cols-[0.9fr_1fr]">
      <Card>
        <CardHeader>
          <Badge variant="teal">360° map</Badge>
          <CardTitle className="flex items-center gap-2">
            <Rotate3D className="size-5 text-teal" />
            Baldness planning visualization
          </CardTitle>
          <CardDescription>Premium rotating-card map for front, temples, top, crown, and donor views.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <HeadMap active={active} />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {mapViews.map((view) => (
              <Button key={view.view} variant={view.view === active ? "secondary" : "outline"} onClick={() => setActive(view.view)}>
                {view.view}
              </Button>
            ))}
          </div>
          <MapDisclaimer />
        </CardContent>
      </Card>

      <div className="space-y-5">
        <DisclaimerBanner />
        <Card>
          <CardHeader>
            <CardTitle>{current.view} view</CardTitle>
            <CardDescription>{current.status}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl border border-blue-300/20 bg-blue-300/10 p-4">
              <p className="text-sm font-semibold text-sky-100">Suggested priority area</p>
              <p className="mt-1 text-sm text-sky-50/80">{current.priority}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {current.zones.map((zone) => (
                <div key={zone} className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm text-muted-foreground">
                  {zone}
                </div>
              ))}
            </div>
            <WarningNote>Donor safety should be confirmed by densitometry, miniaturization review, and surgeon assessment before a high-graft plan.</WarningNote>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Planning legend</CardTitle>
            <CardDescription>Green donor zone, yellow mild thinning, orange moderate thinning, red severe thinning, blue planned transplant outline.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {["Affected area map", "Planned transplant zones", "Donor safety warning", "Suggested priority areas"].map((item) => (
              <div key={item} className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm text-muted-foreground">
                {item}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function BaldnessStageLibrary() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {baldnessStages.map((stage) => (
        <Card key={stage.name}>
          <CardContent className="space-y-4 p-4">
            <StageIllustration tone={stage.color as "emerald" | "teal" | "gold" | "amber" | "red"} label={stage.name} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-semibold text-white">{stage.name}</h3>
                <Badge variant="gold">{stage.range}</Badge>
              </div>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{stage.areas}</p>
            </div>
            <div className="grid gap-2">
              <InfoLine label="HT suitability" value={stage.suitability} />
              <InfoLine label="Common strategy" value={stage.strategy} />
              <InfoLine label="Realistic expectation" value="Final density and suitability vary by donor quality, hair caliber, scalp contrast, and doctor evaluation." />
            </div>
            <p className="rounded-xl border border-amber-300/20 bg-amber-300/10 p-3 text-xs leading-5 text-amber-50/80">{SAFETY_DISCLAIMER}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function HTPlanDashboard() {
  const result = estimateGrafts({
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
  });

  return (
    <div className="space-y-5">
      <DisclaimerBanner />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <PlanMetric label="Profile" value="Guest, 34, Hyderabad" icon={ShieldCheck} />
        <PlanMetric label="Likely stage" value={result.stage} icon={Activity} />
        <PlanMetric label="Graft range" value={`${result.min.toLocaleString()}-${result.high.toLocaleString()}`} icon={DatabaseZap} />
        <PlanMetric label="Estimated cost" value="₹1.8L-₹6.8L" icon={Globe2} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <CardHeader>
            <Badge variant="teal">360° profile map</Badge>
            <CardTitle>Preliminary planning map</CardTitle>
            <CardDescription>Approximate view only, not medical imaging.</CardDescription>
          </CardHeader>
          <CardContent>
            <HeadMap active="HT plan" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Suggested treatment priority</CardTitle>
            <CardDescription>{result.sessionSuggestion}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {result.split.map((item) => (
              <div key={item.label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p className="text-sm text-muted-foreground">{item.label}</p>
                <p className="mt-2 text-xl font-semibold text-white">
                  {item.low.toLocaleString()}-{item.high.toLocaleString()}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <DashboardList title="Best matched cities to explore" items={["Hyderabad", "Bangalore", "Delhi NCR", "Mumbai", "Istanbul for international comparison"]} />
        <DashboardList title="Suggested clinic filters" items={["Doctor-led workflow", "Transparent graft split", "Follow-up support", "Verified Google data", "FUE/DHI support"]} />
        <DashboardList title="Pre-op checklist preview" items={["Medicine review", "Blood tests if advised", "Hairline design questions", "Invoice/package checklist", "Travel plan"]} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Planning report</CardTitle>
          <CardDescription>Report export is wired as a placeholder for PDF generation once user storage and assessment persistence are connected.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button variant="secondary">
            <Download />
            Download report placeholder
          </Button>
          <Button variant="outline">Share report placeholder</Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function PreOpGuide() {
  return (
    <div className="space-y-5">
      <DisclaimerBanner />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {preOpTimeline.map((period) => (
          <Card key={period.period}>
            <CardHeader>
              <Badge variant="teal">{period.period}</Badge>
              <CardTitle>Preparation checklist</CardTitle>
            </CardHeader>
            <CardContent>
              <TrustChecklist items={period.items} />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardCheck className="size-5 text-gold" />
            Questions before booking
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {["Who designs the hairline?", "Who performs extraction and implantation?", "What is the final area-wise graft split?", "What follow-up is included?", "What medicines are prescribed?", "What happens if density goals are not met?"].map((item) => (
            <div key={item} className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm text-muted-foreground">
              {item}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function PostOpTracker() {
  const [checked, setChecked] = useState<Record<string, boolean>>({ "Day 0 surgery day": true });
  const [alert, setAlert] = useState(false);

  return (
    <div className="grid gap-5 xl:grid-cols-[0.72fr_1fr]">
      <div className="xl:col-span-2">
        <DisclaimerBanner />
      </div>
      <Card>
        <CardHeader>
          <Badge variant="teal">Recovery timeline</Badge>
          <CardTitle className="flex items-center gap-2">
            <HeartPulse className="size-5 text-teal" />
            Post-op tracker
          </CardTitle>
          <CardDescription>Track symptoms, photos, washes, medication adherence, and clinic follow-up milestones.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {recoveryTimeline.map((item) => (
            <label key={item} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm text-muted-foreground">
              <Checkbox checked={Boolean(checked[item])} onChange={(event) => setChecked((current) => ({ ...current, [item]: event.target.checked }))} />
              {item}
            </label>
          ))}
        </CardContent>
      </Card>
      <div className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle>Daily recovery log</CardTitle>
            <CardDescription>Pain, swelling, redness, itching, scabs, shedding, medicines, wash, photo, and notes.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <ScaleInput label="Pain score" />
              <ScaleInput label="Swelling score" />
              <ScaleInput label="Redness score" />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {["Itching", "Scabs", "Shedding", "Wash done", "Medicines taken", "Photo uploaded"].map((item) => (
                <label key={item} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm text-muted-foreground">
                  <Checkbox />
                  {item}
                </label>
              ))}
            </div>
            <Textarea placeholder="Daily notes for clinic follow-up." />
            <Button variant="secondary">Save daily log placeholder</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Badge variant="red">Urgent symptoms</Badge>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="size-5 text-red-200" />
              Contact doctor urgently
            </CardTitle>
            <CardDescription>Contact your clinic/doctor urgently or seek emergency care.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid gap-2 sm:grid-cols-2">
              {alertSymptoms.map((symptom) => (
                <label key={symptom} className="flex items-center gap-2 rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-50/80">
                  <Checkbox onChange={(event) => setAlert(event.target.checked || alert)} />
                  {symptom}
                </label>
              ))}
            </div>
            {alert ? <p className="rounded-xl border border-red-400/30 bg-red-500/15 p-3 text-sm font-medium text-red-100">Contact your clinic/doctor urgently or seek emergency care.</p> : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function MedicationTracker() {
  const [message, setMessage] = useState<string | null>(null);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = medicationSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) {
      setMessage(parsed.error.issues[0]?.message ?? "Please complete medicine details.");
      return;
    }
    setMessage("Medication entry validated. Persist to Supabase when auth is connected.");
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[0.8fr_1fr]">
      <div className="xl:col-span-2">
        <DisclaimerBanner />
      </div>
      <Card>
        <CardHeader>
          <Badge variant="amber">Prescription warning</Badge>
          <CardTitle className="flex items-center gap-2">
            <Pill className="size-5 text-gold" />
            Medication tracker
          </CardTitle>
          <CardDescription>Finasteride, dutasteride, antibiotics, painkillers, and post-op medicines must be used only with doctor instruction.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={submit}>
            <label className="grid gap-2 text-sm text-muted-foreground">
              Medicine
              <Select name="name" defaultValue="Minoxidil">
                {medications.map((medicine) => (
                  <option key={medicine}>{medicine}</option>
                ))}
              </Select>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2 text-sm text-muted-foreground">
                Dose
                <Input name="dose" defaultValue="As prescribed" />
              </label>
              <label className="grid gap-2 text-sm text-muted-foreground">
                Frequency
                <Input name="frequency" defaultValue="Once daily" />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2 text-sm text-muted-foreground">
                Start date
                <Input name="startDate" type="date" />
              </label>
              <label className="grid gap-2 text-sm text-muted-foreground">
                Stop date
                <Input name="stopDate" type="date" />
              </label>
            </div>
            <Textarea name="doctorInstruction" defaultValue="Follow only the prescribing doctor's instructions." />
            <Textarea name="sideEffects" placeholder="Side effects or notes." />
            {message ? <p className="rounded-lg border border-teal/20 bg-teal/10 p-3 text-sm text-teal">{message}</p> : null}
            <Button>
              <CalendarCheck />
              Save reminder placeholder
            </Button>
          </form>
        </CardContent>
      </Card>
      <div className="space-y-5">
        <WarningNote>Do not start, stop, or change prescription medicines based on this app. Confirm with a qualified doctor.</WarningNote>
        <Card>
          <CardHeader>
            <CardTitle>Medication log</CardTitle>
            <CardDescription>Demo list for adherence tracking and side-effect notes.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {medications.slice(0, 6).map((medicine, index) => (
              <div key={medicine} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3">
                <div>
                  <p className="text-sm font-medium text-white">{medicine}</p>
                  <p className="text-xs text-muted-foreground">{index < 3 ? "Doctor instruction required" : "Track if prescribed"}</p>
                </div>
                <Badge variant={index < 3 ? "amber" : "default"}>{index < 3 ? "Prescription" : "Optional"}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function LearnModule() {
  return (
    <div className="space-y-5">
      <DisclaimerBanner />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {learnArticles.map((article, index) => (
          <Card key={article}>
            <CardHeader>
              <Badge variant={index % 3 === 0 ? "teal" : index % 3 === 1 ? "gold" : "emerald"}>Education</Badge>
              <CardTitle>{article}</CardTitle>
              <CardDescription>Concise educational article placeholder with review-ready medical disclaimers and admin publishing flow.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-6 text-muted-foreground">{SAFETY_DISCLAIMER}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Baldness stage library</CardTitle>
          <CardDescription>Clean illustrations and educational cards for Norwood, Ludwig, diffuse, and crown thinning patterns.</CardDescription>
        </CardHeader>
        <CardContent>
          <BaldnessStageLibrary />
        </CardContent>
      </Card>
    </div>
  );
}

export function AdminDashboard() {
  return (
    <div className="space-y-5">
      <DataHonestyStrip />
      <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <Badge variant="teal">Admin console</Badge>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-teal" />
              Data management
            </CardTitle>
            <CardDescription>Manage clinics, doctors, prices, verification, education, recovery guidance, and audit logs.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {adminModules.map((module) => (
              <div key={module} className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm text-muted-foreground">
                {module}
              </div>
            ))}
          </CardContent>
        </Card>

        <GooglePlacesSyncPanel />
      </div>
      <ClinicImportPanel />
      <Card>
        <CardHeader>
          <CardTitle>Audit log preview</CardTitle>
          <CardDescription>Every verification, sync, price update, and stale-data mark should be traceable.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          {["Clinic marked needs verification", "Google sync queued", "Price range marked stale", "User-submitted clinic pending review", "Disclaimer updated", "Education article drafted"].map((item) => (
            <div key={item} className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm text-muted-foreground">
              {item}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function ClinicImportPanel() {
  const [csv, setCsv] = useState(
    "name,brand,city,state,country,procedures,price_low,price_high,package_low,package_high,consultation_fee,notes\nExample Hair Clinic,Example Brand,Hyderabad,Telangana,India,FUE|DHI|PRP/GFC,35,140,120000,560000,Needs verification,Manual source review pending",
  );
  const [isImporting, setIsImporting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function importCsv() {
    setIsImporting(true);
    setMessage(null);
    try {
      const response = await fetch("/api/admin/import/clinics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ format: "csv", csv }),
      });
      const payload = (await response.json()) as { ok: boolean; imported?: number; total?: number; message?: string };
      if (!response.ok || !payload.ok) throw new Error(payload.message ?? "Clinic import failed.");
      setMessage(`Imported ${payload.imported ?? 0} clinic record(s). Directory now has ${payload.total ?? "updated"} records.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Clinic import failed.");
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <Badge variant="gold">Manual data import</Badge>
        <CardTitle className="flex items-center gap-2">
          <FileSpreadsheet className="size-5 text-gold" />
          Clinic CSV importer
        </CardTitle>
        <CardDescription>
          Use this for manually verified clinic details from websites, calls, invoices, or admin research. Imported records stay marked as needs verification unless explicitly reviewed.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <Textarea value={csv} onChange={(event) => setCsv(event.target.value)} className="min-h-36 font-mono text-xs" />
        <div className="grid gap-3 md:grid-cols-3">
          {["procedures uses | separator", "prices are approximate planning ranges", "doctors/outcomes need separate verification"].map((item) => (
            <div key={item} className="rounded-lg border border-white/10 bg-white/[0.04] p-3 text-xs leading-5 text-muted-foreground">
              {item}
            </div>
          ))}
        </div>
        {message ? <p className="rounded-lg border border-teal/20 bg-teal/10 p-3 text-sm text-teal">{message}</p> : null}
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={importCsv} disabled={isImporting}>
            {isImporting ? <Loader2 className="animate-spin" /> : <FileSpreadsheet />}
            {isImporting ? "Importing..." : "Import clinic CSV"}
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              setCsv(
                "name,brand,city,state,country,procedures,price_low,price_high,package_low,package_high,consultation_fee,notes\nClinic Name,Brand Name,City,State,India,FUE|DHI|PRP/GFC,35,140,120000,560000,Needs verification,Add source notes here",
              )
            }
          >
            Reset template
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function PlanMetric({ label, value, icon: Icon }: { label: string; value: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <Card>
      <CardContent className="flex items-start gap-3 p-5">
        <div className="grid size-11 shrink-0 place-items-center rounded-xl border border-teal/20 bg-teal/10 text-teal">
          <Icon className="size-5" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
          <p className="mt-2 text-lg font-semibold text-white">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function DashboardList({ title, items }: { title: string; items: string[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <TrustChecklist items={items} />
      </CardContent>
    </Card>
  );
}

function InfoLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm text-white">{value}</p>
    </div>
  );
}

function ScaleInput({ label }: { label: string }) {
  return (
    <label className="grid gap-2 text-sm text-muted-foreground">
      {label}
      <Input type="number" min={0} max={10} defaultValue={1} />
    </label>
  );
}

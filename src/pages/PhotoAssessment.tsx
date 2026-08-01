import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Disclaimer } from "@/components/Disclaimer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { PHOTO_AREAS, PHOTO_INSTRUCTIONS } from "@/data/options";
import { toast } from "sonner";
import { Trash2, Upload, Camera, Sparkles, ShieldCheck, ArrowRight, Loader2, AlertTriangle, Brain, ClipboardCheck, Stethoscope } from "lucide-react";
import { guestPhotos, guestAssessment, fileToDataUrl, type GuestPhoto } from "@/lib/guest";
import { analyzeReadiness, type ExpectationGoal, type LossSpeed, type MedicationReadiness, type ReadinessInputs } from "@/lib/calculator";

type PhotoRow = {
  id: string;
  area: string;
  storage_path?: string;
  severity: number | null;
  notes: string | null;
  url?: string;
  dataUrl?: string;
};

type ReadinessDraft = ReadinessInputs;

const selectClass =
  "h-10 w-full rounded-lg border border-border/50 bg-secondary/50 px-3 text-sm text-foreground outline-none focus:border-primary/60";

const lossSpeedOptions: { value: LossSpeed; label: string }[] = [
  { value: "slow_stable", label: "Slow / stable" },
  { value: "still_progressing", label: "Still progressing" },
  { value: "sudden_shedding", label: "Sudden shedding" },
];

const medicationOptions: { value: MedicationReadiness; label: string }[] = [
  { value: "not_tried", label: "Not tried" },
  { value: "under_6_months", label: "Doctor-prescribed, under 6 months" },
  { value: "stable_6_months", label: "Stable 6+ months" },
  { value: "stopped_side_effects", label: "Stopped / side effects" },
];

const expectationOptions: { value: ExpectationGoal; label: string }[] = [
  { value: "natural_conservative", label: "Natural conservative" },
  { value: "maximum_density", label: "Maximum density" },
  { value: "crown_first", label: "Crown first" },
  { value: "repair_previous_ht", label: "Repair previous HT" },
];

const readinessFlags: { key: keyof Pick<ReadinessDraft, "patchyLoss" | "scalpSymptoms" | "medicalTrigger" | "previousHt" | "clinicPressure">; label: string }[] = [
  { key: "patchyLoss", label: "Patchy/circular loss" },
  { key: "scalpSymptoms", label: "Pain, burning, scaling, pus, or heavy itch" },
  { key: "medicalTrigger", label: "Recent illness, stress, weight loss, medicine, thyroid/iron concern" },
  { key: "previousHt", label: "Previous hair transplant" },
  { key: "clinicPressure", label: "Clinic is pushing discount or same-day booking" },
];

export default function PhotoAssessment() {
  const { user } = useAuth();
  const isGuest = !user;
  const [photos, setPhotos] = useState<PhotoRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [readinessDraft, setReadinessDraft] = useState<ReadinessDraft>({
    ageGroup: "25-34",
    donorQuality: "average",
    diffuseThinning: 1,
    lossSpeed: "still_progressing",
    medicationReadiness: "not_tried",
    expectationGoal: "natural_conservative",
    patchyLoss: false,
    scalpSymptoms: false,
    medicalTrigger: false,
    previousHt: false,
    clinicPressure: false,
  });
  const readiness = useMemo(() => analyzeReadiness(readinessDraft), [readinessDraft]);

  const load = async () => {
    setLoading(true);
    if (isGuest) {
      const guest = guestPhotos.list();
      setPhotos(guest.map((g) => ({ id: g.id, area: g.area, severity: g.severity, notes: g.notes || null, dataUrl: g.dataUrl })));
    } else {
      const { data } = await supabase
        .from("scalp_photos").select("*").eq("user_id", user!.id).order("created_at", { ascending: false });
      const withUrls: PhotoRow[] = [];
      for (const row of data || []) {
        const { data: signed } = await supabase.storage.from("scalp-photos").createSignedUrl(row.storage_path, 3600);
        withUrls.push({ ...row, url: signed?.signedUrl });
      }
      setPhotos(withUrls);
    }
    setLoading(false);
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [user]);

  const upload = async (areaKey: string, file: File) => {
    setUploading(areaKey);
    try {
      if (isGuest) {
        const dataUrl = await fileToDataUrl(file);
        const p: GuestPhoto = { id: crypto.randomUUID(), area: areaKey, dataUrl, severity: 0, createdAt: Date.now() };
        guestPhotos.upsert(p);
      } else {
        const ext = file.name.split(".").pop() || "jpg";
        const path = `${user!.id}/${areaKey}-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("scalp-photos").upload(path, file, { upsert: false, contentType: file.type });
        if (upErr) throw upErr;
        const { error: insErr } = await supabase.from("scalp_photos").insert({ user_id: user!.id, area: areaKey, storage_path: path, severity: 0 });
        if (insErr) throw insErr;
      }
      toast.success("Photo added");
      await load();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally { setUploading(null); }
  };

  const updateRow = async (id: string, patch: { severity?: number; notes?: string }) => {
    setPhotos((p) => p.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    if (isGuest) {
      const row = guestPhotos.list().find((g) => g.id === id);
      if (row) guestPhotos.upsert({ ...row, ...patch });
    } else {
      await supabase.from("scalp_photos").update(patch).eq("id", id);
    }
  };

  const remove = async (row: PhotoRow) => {
    if (!confirm("Delete this photo?")) return;
    if (isGuest) guestPhotos.remove(row.id);
    else {
      if (row.storage_path) await supabase.storage.from("scalp-photos").remove([row.storage_path]);
      await supabase.from("scalp_photos").delete().eq("id", row.id);
    }
    setPhotos((p) => p.filter((r) => r.id !== row.id));
  };

  const analyze = async () => {
    if (photos.length < 2) {
      toast.error("Upload at least 2 photos for a meaningful estimate (front + crown ideally)");
      return;
    }
    setAnalyzing(true);
    try {
      // Build payload — for guest use dataUrl directly; for signed-in fetch dataUrl from signed URL
      const photoPayload: { area: string; dataUrl: string }[] = [];
      for (const p of photos.slice(0, 7)) {
        if (p.dataUrl) {
          photoPayload.push({ area: p.area, dataUrl: p.dataUrl });
        } else if (p.url) {
          const blob = await fetch(p.url).then((r) => r.blob());
          const reader = new FileReader();
          const dataUrl: string = await new Promise((res, rej) => {
            reader.onload = () => res(String(reader.result));
            reader.onerror = rej;
            reader.readAsDataURL(blob);
          });
          photoPayload.push({ area: p.area, dataUrl });
        }
      }

      const meta = {
        severities: Object.fromEntries(photos.map((p) => [p.area, p.severity || 0])),
        readiness: { ...readinessDraft, status: readiness.status, score: readiness.score },
      };

      const { data, error } = await supabase.functions.invoke("analyze-photos", {
        body: { photos: photoPayload, meta },
      });
      if (error) throw error;
      const r = data?.result || {};
      const assessment = {
        norwoodStage: r.norwood_stage || undefined,
        ludwigStage: r.ludwig_stage || undefined,
        pattern: r.pattern || undefined,
        affectedZones: r.affected_zones || [],
        graftLow: r.graft_estimate_low || undefined,
        graftHigh: r.graft_estimate_high || undefined,
        zoneSplit: r.zone_split || undefined,
        donorQuality: r.donor_quality || undefined,
        sessions: r.sessions_required || undefined,
        confidence: r.confidence_score || undefined,
        riskFlags: Array.from(new Set([...(readiness.redFlags || []), ...(r.risk_flags || [])])),
        notes: r.notes || "",
        isDemo: false,
        updatedAt: Date.now(),
      };
      guestAssessment.set(assessment);
      // Save to DB for signed-in users
      if (!isGuest) {
        const { data: job } = await supabase.from("photo_analysis_jobs").insert({
          user_id: user!.id, status: "completed", source: "user", inputs: meta,
        }).select().single();
        if (job) {
          await supabase.from("photo_analysis_results").insert({
            job_id: job.id, user_id: user!.id,
            norwood_stage: r.norwood_stage, ludwig_stage: r.ludwig_stage, pattern: r.pattern,
            affected_zones: r.affected_zones, graft_estimate_low: r.graft_estimate_low,
            graft_estimate_high: r.graft_estimate_high, zone_split: r.zone_split,
            donor_quality: r.donor_quality, sessions_required: r.sessions_required,
            risk_flags: r.risk_flags, confidence_score: r.confidence_score, notes: r.notes,
            raw_response: r, is_demo: false,
          });
        }
      }
      toast.success("Assessment ready!");
      window.location.href = "/planning";
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Analysis failed. Please try again.");
    } finally { setAnalyzing(false); }
  };

  return (
    <div className="container py-10 max-w-6xl">
      <header className="mb-6">
        <div className="text-xs uppercase tracking-wider text-primary mb-2">Step 1</div>
        <h1 className="font-display text-3xl md:text-5xl font-bold">Photo Assessment</h1>
        <p className="text-muted-foreground mt-3 max-w-2xl">
          Upload scalp photos from multiple angles. AI gives a preliminary stage and graft estimate —
          always confirmed later by a surgeon.
        </p>
      </header>

      {isGuest && (
        <div className="glass-gold rounded-2xl p-5 mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <ShieldCheck className="h-6 w-6 text-primary shrink-0" />
          <div className="flex-1">
            <div className="font-semibold text-sm">Guest mode — photos stay on this device.</div>
            <div className="text-xs text-muted-foreground mt-1">
              Create a free profile to save your assessment, sync across devices and unlock the recovery tracker.
            </div>
          </div>
          <Button asChild size="sm" className="bg-gradient-gold text-primary-foreground rounded-xl">
            <Link to="/auth">Create profile <ArrowRight className="h-3 w-3 ml-1" /></Link>
          </Button>
        </div>
      )}

      <Disclaimer tone="warning" className="mb-6">
        AI-assisted preliminary estimate based on photo visibility and your inputs. <strong>Not a diagnosis.</strong>
        A qualified hair-transplant surgeon must examine you in person before any treatment.
      </Disclaimer>

      <Card className="mb-6 glass border-border/40">
        <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Camera className="h-5 w-5" /> Photo tips</CardTitle></CardHeader>
        <CardContent>
          <ul className="grid sm:grid-cols-2 gap-2 text-sm text-muted-foreground list-disc pl-5">
            {PHOTO_INSTRUCTIONS.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </CardContent>
      </Card>

      <Card className="mb-6 glass border-border/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Stethoscope className="h-5 w-5 text-primary" />
            Human readiness before clinic shopping
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <FieldSelect label="Age group" value={readinessDraft.ageGroup} onChange={(value) => setReadinessDraft((d) => ({ ...d, ageGroup: value as ReadinessDraft["ageGroup"] }))}>
                {["<25", "25-34", "35-44", "45-54", "55+"].map((option) => <option key={option}>{option}</option>)}
              </FieldSelect>
              <FieldSelect label="Donor quality" value={readinessDraft.donorQuality} onChange={(value) => setReadinessDraft((d) => ({ ...d, donorQuality: value as ReadinessDraft["donorQuality"] }))}>
                {["poor", "average", "good", "excellent"].map((option) => <option key={option}>{option}</option>)}
              </FieldSelect>
              <FieldSelect label="Loss speed" value={readinessDraft.lossSpeed} onChange={(value) => setReadinessDraft((d) => ({ ...d, lossSpeed: value as LossSpeed }))}>
                {lossSpeedOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </FieldSelect>
              <FieldSelect label="Medication history" value={readinessDraft.medicationReadiness} onChange={(value) => setReadinessDraft((d) => ({ ...d, medicationReadiness: value as MedicationReadiness }))}>
                {medicationOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </FieldSelect>
              <FieldSelect label="Main goal" value={readinessDraft.expectationGoal} onChange={(value) => setReadinessDraft((d) => ({ ...d, expectationGoal: value as ExpectationGoal }))}>
                {expectationOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </FieldSelect>
              <FieldSelect label="Diffuse thinning" value={String(readinessDraft.diffuseThinning)} onChange={(value) => setReadinessDraft((d) => ({ ...d, diffuseThinning: Number(value) }))}>
                {[0, 1, 2, 3].map((option) => <option key={option} value={option}>{option}/3</option>)}
              </FieldSelect>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {readinessFlags.map((flag) => (
                <label key={flag.key} className="flex items-start gap-2 rounded-xl border border-border/40 bg-secondary/30 p-3 text-sm text-muted-foreground">
                  <Checkbox
                    checked={Boolean(readinessDraft[flag.key])}
                    onCheckedChange={(checked) => setReadinessDraft((d) => ({ ...d, [flag.key]: Boolean(checked) }))}
                    className="mt-0.5"
                  />
                  <span>{flag.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-primary/25 bg-primary/10 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs uppercase tracking-wider text-primary">Readiness result</div>
                  <div className="font-display text-2xl font-bold mt-1">{readiness.title}</div>
                </div>
                <div className="text-right">
                  <div className="font-display text-3xl font-bold text-gradient-gold">{readiness.score}</div>
                  <div className="text-[10px] text-muted-foreground">/100</div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-3">{readiness.summary}</p>
            </div>

            {readiness.redFlags.length > 0 && (
              <DecisionBlock icon={AlertTriangle} tone="warning" title="Diagnose before booking" items={readiness.redFlags} />
            )}
            <div className="grid sm:grid-cols-2 gap-3">
              <DecisionBlock icon={Brain} title="First checks" items={readiness.diagnosticChecks.slice(0, 3)} />
              <DecisionBlock icon={ClipboardCheck} title="Clinic questions" items={readiness.clinicQuestions.slice(0, 3)} />
            </div>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="text-muted-foreground">Loading…</div>
      ) : (
        <>
          <div className="grid md:grid-cols-2 gap-4">
            {PHOTO_AREAS.map((area) => {
              const rows = photos.filter((p) => p.area === area.key);
              return (
                <div key={area.key} className="glass rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="font-display font-semibold">{area.label}</div>
                    <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-gold text-primary-foreground text-xs font-medium cursor-pointer hover:opacity-90">
                      <Upload className="h-3.5 w-3.5" />
                      {uploading === area.key ? "Uploading…" : "Upload"}
                      <input type="file" accept="image/*" className="hidden"
                        onChange={(e) => e.target.files?.[0] && upload(area.key, e.target.files[0])} />
                    </label>
                  </div>
                  {rows.length === 0 && (
                    <div className="aspect-video rounded-lg border border-dashed border-border/40 flex items-center justify-center text-xs text-muted-foreground">
                      No photo yet
                    </div>
                  )}
                  {rows.map((row) => (
                    <div key={row.id} className="space-y-2 mt-2">
                      <img src={row.dataUrl || row.url} alt={area.label} className="w-full max-h-56 object-cover rounded-lg border border-border/30" />
                      <div>
                        <Label className="text-xs">Severity: <span className="text-primary font-semibold">{row.severity ?? 0}/5</span></Label>
                        <Slider value={[row.severity ?? 0]} min={0} max={5} step={1}
                          onValueChange={([v]) => updateRow(row.id, { severity: v })} />
                      </div>
                      <Textarea rows={2} placeholder="Notes (optional)" value={row.notes || ""}
                        onChange={(e) => updateRow(row.id, { notes: e.target.value })} className="text-sm" />
                      <Button size="sm" variant="ghost" onClick={() => remove(row)} className="text-destructive">
                        <Trash2 className="h-3.5 w-3.5 mr-1" /> Remove
                      </Button>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          {/* Analyze CTA */}
          <div className="mt-8 glass-strong rounded-2xl p-6 border-gradient-gold flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <div className="h-12 w-12 rounded-xl bg-gradient-gold flex items-center justify-center shadow-glow shrink-0">
              <Sparkles className="h-6 w-6 text-primary-foreground" />
            </div>
            <div className="flex-1">
              <div className="font-display font-semibold text-lg">Run AI photo analysis</div>
              <div className="text-sm text-muted-foreground">
                Uses an AI vision model to give a preliminary Norwood/Ludwig estimate and graft range.
              </div>
            </div>
            <Button onClick={analyze} disabled={analyzing || photos.length < 2}
              className="bg-gradient-gold text-primary-foreground rounded-xl h-11 px-5">
              {analyzing ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Analyzing…</> : <>Analyze <ArrowRight className="h-4 w-4 ml-2" /></>}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

function FieldSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-2 text-sm text-muted-foreground">
      {label}
      <select className={selectClass} value={value} onChange={(event) => onChange(event.target.value)}>
        {children}
      </select>
    </label>
  );
}

function DecisionBlock({
  icon: Icon,
  title,
  items,
  tone = "default",
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  items: string[];
  tone?: "default" | "warning";
}) {
  return (
    <div className={`rounded-2xl border p-4 ${tone === "warning" ? "border-warning/35 bg-warning/10" : "border-border/40 bg-secondary/30"}`}>
      <div className="flex items-center gap-2 text-sm font-semibold">
        <Icon className={tone === "warning" ? "h-4 w-4 text-warning" : "h-4 w-4 text-primary"} />
        {title}
      </div>
      <ul className="mt-3 space-y-2 text-xs leading-5 text-muted-foreground">
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}

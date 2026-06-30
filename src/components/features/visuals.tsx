import { AlertTriangle, CheckCircle2, CircleDot, ShieldCheck } from "lucide-react";

import { MAP_DISCLAIMER, SAFETY_DISCLAIMER, type DataConfidence } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const toneClasses = {
  emerald: "from-emerald/30 via-emerald/10 to-white/[0.03] border-emerald/20 text-emerald",
  teal: "from-teal/30 via-teal/10 to-white/[0.03] border-teal/20 text-teal",
  gold: "from-gold/30 via-gold/10 to-white/[0.03] border-gold/20 text-gold",
  amber: "from-amber-300/30 via-amber-300/10 to-white/[0.03] border-amber-300/20 text-amber-200",
  red: "from-red-500/30 via-red-500/10 to-white/[0.03] border-red-400/20 text-red-200",
};

export function StageIllustration({ tone = "teal", label }: { tone?: keyof typeof toneClasses; label: string }) {
  return (
    <div className={cn("relative aspect-[4/3] overflow-hidden rounded-2xl border bg-gradient-to-br p-4", toneClasses[tone])}>
      <div className="absolute inset-x-6 top-5 h-24 rounded-full border border-current/30 bg-current/10" />
      <div className="absolute left-1/2 top-12 h-40 w-28 -translate-x-1/2 rounded-[46%] border border-white/20 bg-black/35 shadow-2xl" />
      <div className="absolute left-1/2 top-14 h-16 w-24 -translate-x-1/2 rounded-t-full bg-current/30 blur-[1px]" />
      <div className="absolute left-[27%] top-[42%] h-12 w-10 rounded-full bg-current/25" />
      <div className="absolute right-[27%] top-[42%] h-12 w-10 rounded-full bg-current/25" />
      <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-xl border border-white/10 bg-black/42 px-3 py-2 backdrop-blur-md">
        <span className="text-xs font-semibold text-white">{label}</span>
        <CircleDot className="size-4 text-current" />
      </div>
    </div>
  );
}

export function HeadMap({ active = "Front", compact = false }: { active?: string; compact?: boolean }) {
  return (
    <div className={cn("relative mx-auto aspect-square w-full max-w-[340px]", compact && "max-w-[260px]")}>
      <div className="absolute inset-8 rounded-full border border-white/10 bg-gradient-to-br from-white/[0.09] to-black/30 shadow-2xl" />
      <div className="absolute left-1/2 top-[13%] h-[67%] w-[48%] -translate-x-1/2 rounded-[47%] border border-white/20 bg-[#141b22]" />
      <div className="absolute left-[31%] top-[31%] h-[14%] w-[18%] rounded-full bg-amber-300/60 blur-[1px]" />
      <div className="absolute right-[31%] top-[31%] h-[14%] w-[18%] rounded-full bg-orange-400/65 blur-[1px]" />
      <div className="absolute left-1/2 top-[24%] h-[28%] w-[40%] -translate-x-1/2 rounded-t-full border-2 border-sky-300/80 bg-sky-300/10" />
      <div className="absolute left-1/2 top-[41%] h-[18%] w-[34%] -translate-x-1/2 rounded-full bg-yellow-300/40" />
      <div className="absolute left-1/2 top-[58%] h-[16%] w-[28%] -translate-x-1/2 rounded-full bg-red-500/45" />
      <div className="absolute left-1/2 bottom-[10%] h-[18%] w-[54%] -translate-x-1/2 rounded-full border border-emerald/50 bg-emerald/25" />
      <div className="absolute inset-0 rounded-full border border-teal/20" />
      <div className="absolute left-1/2 top-3 -translate-x-1/2 rounded-full border border-white/10 bg-black/55 px-3 py-1 text-xs font-medium text-white">
        {active}
      </div>
      <div className="absolute bottom-3 left-1/2 grid w-[88%] -translate-x-1/2 grid-cols-4 gap-1 text-[9px] text-white/80">
        <Legend color="bg-emerald" label="Donor" />
        <Legend color="bg-yellow-300" label="Mild" />
        <Legend color="bg-orange-400" label="Moderate" />
        <Legend color="bg-red-500" label="Severe" />
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center justify-center gap-1 rounded-full bg-black/45 px-2 py-1">
      <span className={cn("size-2 rounded-full", color)} />
      <span>{label}</span>
    </div>
  );
}

export function ProgressRing({ value, label, tone = "teal" }: { value: number; label: string; tone?: "teal" | "gold" | "emerald" | "amber" | "red" }) {
  const color = tone === "gold" ? "#D6B25E" : tone === "emerald" ? "#34D399" : tone === "amber" ? "#FCD34D" : tone === "red" ? "#FCA5A5" : "#2DD4BF";
  const circumference = 2 * Math.PI * 42;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 100 100" className="size-16 -rotate-90">
        <circle cx="50" cy="50" r="42" stroke="rgba(255,255,255,0.08)" strokeWidth="9" fill="none" />
        <circle
          cx="50"
          cy="50"
          r="42"
          stroke={color}
          strokeWidth="9"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div>
        <p className="text-2xl font-semibold text-white">{value}%</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export function HeroAssessmentVisual() {
  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="absolute inset-6 rounded-full bg-teal/10 blur-3xl" />
      <Card className="aurora-border relative">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Badge variant="gold">Demo assessment</Badge>
              <CardTitle className="mt-3">Likely Norwood 3V-4 pattern</CardTitle>
              <CardDescription>Approximate graft requirement: 3,200-4,500 grafts</CardDescription>
            </div>
            <ProgressRing value={68} label="Confidence" tone="teal" />
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-[1fr_0.9fr]">
          <HeadMap active="360 map" compact />
          <div className="space-y-3">
            {[
              ["Hairline / temples", "1,800-2,300"],
              ["Mid-scalp", "700-1,000"],
              ["Crown", "700-1,200"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-white/10 bg-white/[0.045] p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">{label}</span>
                  <span className="text-sm font-semibold text-white">{value}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-amber-300/20 bg-amber-300/10 p-3 text-xs leading-5 text-amber-50/80 lg:col-span-2">
            {SAFETY_DISCLAIMER}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function DataConfidenceBadge({ confidence }: { confidence: DataConfidence }) {
  const variant = confidence === "High" ? "emerald" : confidence === "Medium" ? "gold" : "amber";
  return <Badge variant={variant}>Data confidence: {confidence}</Badge>;
}

export function TrustChecklist({ items }: { items: string[] }) {
  return (
    <div className="grid gap-2">
      {items.map((item) => (
        <div key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald" />
          <span>{item}</span>
        </div>
      ))}
    </div>
  );
}

export function WarningNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-amber-300/20 bg-amber-300/10 p-4">
      <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-200" />
      <p className="text-sm leading-6 text-amber-50/80">{children}</p>
    </div>
  );
}

export function MapDisclaimer() {
  return (
    <div className="flex gap-3 rounded-2xl border border-sky-300/20 bg-sky-300/10 p-4">
      <ShieldCheck className="mt-0.5 size-5 shrink-0 text-sky-200" />
      <p className="text-sm leading-6 text-sky-50/80">{MAP_DISCLAIMER}</p>
    </div>
  );
}

import Link from "next/link";
import { Activity, Calculator, CheckCircle2, MapPin, ShieldCheck, Sparkles, UploadCloud } from "lucide-react";

import { DataHonestyStrip, DisclaimerBanner } from "@/components/disclaimer-banner";
import { HeroAssessmentVisual, StageIllustration } from "@/components/features/visuals";
import { MotionGrid, MotionItem, MotionShell } from "@/components/motion-shell";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { baldnessStages, clinics, recoveryTimeline } from "@/lib/data";
import { cn } from "@/lib/utils";

const process = [
  { title: "Upload photos", icon: UploadCloud, copy: "Front, temples, top, crown, donor, and optional beard donor views." },
  { title: "Get preliminary estimate", icon: Sparkles, copy: "Likely stage, area-wise graft split, confidence, and risk flags." },
  { title: "Compare clinics and cost", icon: MapPin, copy: "Sample/sync-ready directory with transparent data labels and pricing ranges." },
  { title: "Plan HT and track recovery", icon: Activity, copy: "Pre-op checklist, medicine tracker, and post-op timeline." },
];

const why = [
  "Transparent estimates",
  "Clinic comparison",
  "No fake guarantees",
  "Planning-first approach",
  "Data source labels",
  "Privacy-focused photo handling",
];

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="grid min-h-[calc(100vh-6rem)] items-center gap-8 py-6 lg:grid-cols-[1fr_0.95fr]">
        <MotionShell>
          <Badge variant="gold">HT Compass</Badge>
          <h1 className="mt-5 text-balance text-5xl font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl">Plan your hair transplant with clarity.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
            Upload scalp photos, estimate grafts, compare clinics, calculate costs, and track recovery - all in one premium planning workspace.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/assessment" className={buttonVariants({ size: "lg" })}>
              <Sparkles />
              Try Free Photo Assessment
            </Link>
            <Link href="/explore-clinics" className={buttonVariants({ variant: "outline", size: "lg" })}>
              <MapPin />
              Explore Clinics
            </Link>
            <Link href="/graft-calculator" className={buttonVariants({ variant: "secondary", size: "lg" })}>
              <Calculator />
              Estimate Grafts & Cost
            </Link>
          </div>
        </MotionShell>
        <MotionShell delay={0.12}>
          <HeroAssessmentVisual />
        </MotionShell>
      </section>

      <DisclaimerBanner />
      <DataHonestyStrip />

      <section className="space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge variant="teal">4-step process</Badge>
            <h2 className="mt-3 text-3xl font-semibold text-white">From uncertainty to a planning report</h2>
          </div>
          <Button variant="outline">Create free profile</Button>
        </div>
        <MotionGrid>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {process.map((step, index) => {
              const Icon = step.icon;
              return (
                <MotionItem key={step.title}>
                  <Card className="h-full">
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="grid size-12 place-items-center rounded-xl border border-teal/20 bg-teal/10 text-teal">
                          <Icon className="size-5" />
                        </div>
                        <span className="text-3xl font-semibold text-white/10">0{index + 1}</span>
                      </div>
                      <h3 className="mt-5 text-lg font-semibold text-white">{step.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.copy}</p>
                    </CardContent>
                  </Card>
                </MotionItem>
              );
            })}
          </div>
        </MotionGrid>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1fr_0.9fr]">
        <Card>
          <CardHeader>
            <Badge variant="gold">Baldness stage library</Badge>
            <CardTitle>Educational visual cards</CardTitle>
            <CardDescription>Norwood, Ludwig, diffuse, and crown-thinning stages with realistic expectations and donor warnings.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3">
            {baldnessStages.slice(2, 5).map((stage) => (
              <div key={stage.name}>
                <StageIllustration tone={stage.color as "teal" | "gold" | "amber" | "red" | "emerald"} label={stage.name} />
                <p className="mt-3 text-sm font-semibold text-white">{stage.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{stage.range}</p>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Badge variant="teal">Recovery tracker preview</Badge>
            <CardTitle>Post-op timeline</CardTitle>
            <CardDescription>Daily logs, symptoms, wash, medicines, photos, and alert symptoms.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            {recoveryTimeline.slice(0, 6).map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm text-muted-foreground">
                <CheckCircle2 className={cn("size-4", item.includes("Day 0") ? "text-emerald" : "text-teal")} />
                {item}
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-5 xl:grid-cols-[0.75fr_1fr]">
        <Card>
          <CardHeader>
            <Badge variant="gold">Why HT Compass?</Badge>
            <CardTitle>Planning-first medical-tech trust</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {why.map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm text-muted-foreground">
                <ShieldCheck className="size-4 text-gold" />
                {item}
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Badge variant="teal">Top city sample cards</Badge>
            <CardTitle>Clinic discovery with verification labels</CardTitle>
            <CardDescription>India-wide clinic discovery with Google Places/API sync and admin verification architecture.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-3">
            {clinics.slice(0, 3).map((clinic) => (
              <div key={clinic.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <Badge variant="amber">{clinic.verificationStatus}</Badge>
                <h3 className="mt-3 font-semibold text-white">{clinic.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{clinic.city}</p>
                <p className="mt-3 text-xs leading-5 text-muted-foreground">Google rating: Not synced. Data confidence: {clinic.dataConfidence}.</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

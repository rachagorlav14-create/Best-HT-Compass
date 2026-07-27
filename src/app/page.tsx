import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  Route,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UploadCloud,
} from "lucide-react";

import { DataHonestyStrip, DisclaimerBanner } from "@/components/disclaimer-banner";
import { HeroAssessmentVisual, ProgressRing, StageIllustration } from "@/components/features/visuals";
import { MotionGrid, MotionItem, MotionShell } from "@/components/motion-shell";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { baldnessStages, clinics, recoveryTimeline } from "@/lib/data";
import { cn } from "@/lib/utils";

const routeCards = [
  {
    title: "I only have photos",
    copy: "Start with guided scalp views, quality checks, stage estimate, donor warnings, and doctor-confirmed next questions.",
    href: "/assessment",
    icon: UploadCloud,
    cta: "Start assessment",
    tone: "teal",
  },
  {
    title: "I know my stage",
    copy: "Use severity sliders to model likely graft ranges, density choices, staged-session needs, and practical planning numbers.",
    href: "/graft-calculator",
    icon: Calculator,
    cta: "Estimate grafts",
    tone: "gold",
  },
  {
    title: "I am comparing clinics",
    copy: "Filter clinics, compare verification status, shortlist doctors, and keep unverified claims clearly labeled.",
    href: "/explore-clinics",
    icon: MapPin,
    cta: "Compare options",
    tone: "emerald",
  },
  {
    title: "I already booked HT",
    copy: "Organize pre-op tasks, medicine reminders, recovery milestones, symptoms, and follow-up photo logs.",
    href: "/ht-plan",
    icon: ClipboardCheck,
    cta: "Build plan",
    tone: "amber",
  },
] as const;

const decisionSignals = [
  { label: "Pattern clarity", value: 68, text: "Good enough for planning questions, not diagnosis.", tone: "teal" as const },
  { label: "Donor caution", value: 54, text: "Needs surgeon review before aggressive coverage.", tone: "gold" as const },
  { label: "Clinic readiness", value: 76, text: "Ready to compare verified consultation data.", tone: "emerald" as const },
];

const trustRules = [
  "No guaranteed graft counts or outcomes",
  "Doctor confirmation stays visible",
  "Clinic data has source labels",
  "Costs show practical ranges",
  "Photo planning is privacy-first",
  "Every result includes next questions",
];

const planningSteps = [
  { title: "Capture", copy: "Front, temples, top, crown, donor, and optional beard donor views.", icon: UploadCloud },
  { title: "Estimate", copy: "Stage, graft split, confidence, donor risk, and staged-session suggestion.", icon: Sparkles },
  { title: "Compare", copy: "Clinic, doctor, cost, city, technique, and verification status side by side.", icon: Stethoscope },
  { title: "Prepare", copy: "Pre-op checklist, medication tracker, recovery logs, and follow-up photos.", icon: Activity },
];

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="grid min-h-[calc(100vh-11rem)] items-center gap-8 py-4 lg:grid-cols-[1fr_0.92fr]">
        <MotionShell>
          <Badge variant="gold">HT Compass</Badge>
          <h1 className="mt-5 text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
            A practical hair transplant planning desk for every stage.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
            Start with photos, estimate grafts, compare clinics, calculate cost, and organize recovery without confusing medical claims or hidden data assumptions.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/assessment" className={buttonVariants({ size: "lg" })}>
              <Sparkles />
              Start Free Assessment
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
          <div className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-3">
            {[
              ["Stage", "Norwood, Ludwig, diffuse"],
              ["Planning", "Grafts, costs, sessions"],
              ["Aftercare", "Medicines, symptoms, photos"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
                <p className="text-xs uppercase text-muted-foreground">{label}</p>
                <p className="mt-1 text-sm font-semibold text-white">{value}</p>
              </div>
            ))}
          </div>
        </MotionShell>
        <MotionShell delay={0.12}>
          <HeroAssessmentVisual />
        </MotionShell>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_0.95fr]">
        <DisclaimerBanner />
        <DataHonestyStrip />
      </section>

      <section className="space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge variant="teal">Choose your route</Badge>
            <h2 className="mt-3 text-3xl font-semibold text-white">Start where you are right now</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              HT Compass should work for a curious beginner, someone comparing doctors, or a person already preparing for surgery.
            </p>
          </div>
          <Link href="/profile" className={buttonVariants({ variant: "outline" })}>
            Create free profile
          </Link>
        </div>
        <MotionGrid>
          <div className="grid gap-4 md:grid-cols-2">
            {routeCards.map((route) => {
              const Icon = route.icon;
              return (
                <MotionItem key={route.title}>
                  <Link href={route.href} className="group block h-full">
                    <Card className="h-full transition hover:-translate-y-0.5 hover:border-teal/30">
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div className={cn("grid size-11 place-items-center rounded-lg border", route.tone === "gold" ? "border-gold/25 bg-gold/10 text-gold" : route.tone === "emerald" ? "border-emerald/25 bg-emerald/10 text-emerald" : route.tone === "amber" ? "border-amber-300/25 bg-amber-300/10 text-amber-200" : "border-teal/25 bg-teal/10 text-teal")}>
                            <Icon className="size-5" />
                          </div>
                          <ArrowRight className="size-5 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-white" />
                        </div>
                        <h3 className="mt-5 text-lg font-semibold text-white">{route.title}</h3>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">{route.copy}</p>
                        <p className="mt-4 text-sm font-semibold text-teal">{route.cta}</p>
                      </CardContent>
                    </Card>
                  </Link>
                </MotionItem>
              );
            })}
          </div>
        </MotionGrid>
      </section>

      <section className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <CardHeader>
            <Badge variant="gold">Decision snapshot</Badge>
            <CardTitle>Know what is ready and what still needs confirmation</CardTitle>
            <CardDescription>Every planning result should separate confidence, caution, and next action.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            {decisionSignals.map((signal) => (
              <div key={signal.label} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
                <ProgressRing value={signal.value} label={signal.label} tone={signal.tone} />
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{signal.text}</p>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Badge variant="teal">Planning workflow</Badge>
            <CardTitle>From uncertainty to a usable consultation report</CardTitle>
            <CardDescription>Use the app as a guided checklist, not a one-click medical answer.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 lg:grid-cols-4">
              {planningSteps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="grid size-10 place-items-center rounded-lg border border-teal/20 bg-teal/10 text-teal">
                        <Icon className="size-4" />
                      </div>
                      <span className="text-2xl font-semibold text-white/12">0{index + 1}</span>
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-white">{step.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.copy}</p>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                ["Cost clarity", "India and global price ranges"],
                ["Clinic checks", "Verification labels before trust"],
                ["Recovery support", "Milestones and red-flag symptoms"],
              ].map(([label, copy]) => (
                <div key={label} className="rounded-lg border border-white/10 bg-black/20 p-3">
                  <p className="text-sm font-semibold text-white">{label}</p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{copy}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1fr_0.9fr]">
        <Card>
          <CardHeader>
            <Badge variant="gold">Baldness stage library</Badge>
            <CardTitle>Educational pattern cards</CardTitle>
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
              <div key={item} className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-3 text-sm text-muted-foreground">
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
            <Badge variant="gold">Trust rules</Badge>
            <CardTitle>Planning-first medical-tech guardrails</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {trustRules.map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-3 text-sm text-muted-foreground">
                <ShieldCheck className="size-4 shrink-0 text-gold" />
                {item}
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Badge variant="teal">Clinic discovery</Badge>
            <CardTitle>Shortlist clinics with verification labels</CardTitle>
            <CardDescription>India-wide discovery with Google Places/API sync architecture and admin verification.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-3">
            {clinics.slice(0, 3).map((clinic) => (
              <Link key={clinic.id} href="/clinic-compare" className="group rounded-lg border border-white/10 bg-white/[0.04] p-4 transition hover:-translate-y-0.5 hover:border-teal/30">
                <Badge variant="amber">{clinic.verificationStatus}</Badge>
                <h3 className="mt-3 font-semibold text-white">{clinic.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{clinic.city}</p>
                <p className="mt-3 text-xs leading-5 text-muted-foreground">Data confidence: {clinic.dataConfidence}. Compare doctor involvement, pricing, and source labels before shortlisting.</p>
                <p className="mt-3 flex items-center gap-1 text-xs font-semibold text-teal">
                  Compare clinic <ArrowRight className="size-3 transition group-hover:translate-x-1" />
                </p>
              </Link>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="overflow-hidden rounded-lg border border-teal/20 bg-teal/10 p-5 sm:p-6">
        <div className="grid gap-5 lg:grid-cols-[0.7fr_1fr_auto] lg:items-center">
          <div>
            <Badge variant="teal">Ready to begin</Badge>
            <h2 className="mt-3 text-2xl font-semibold text-white">Build a report you can take to a qualified surgeon.</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["1", "Assess photos"],
              ["2", "Estimate grafts and cost"],
              ["3", "Compare clinics"],
            ].map(([number, label]) => (
              <div key={label} className="flex items-center gap-3 rounded-lg border border-white/10 bg-black/20 p-3">
                <span className="grid size-8 place-items-center rounded-lg bg-white/10 text-sm font-semibold text-white">{number}</span>
                <span className="text-sm text-muted-foreground">{label}</span>
              </div>
            ))}
          </div>
          <Link href="/assessment" className={buttonVariants({ size: "lg" })}>
            <Route />
            Start now
          </Link>
        </div>
      </section>
    </div>
  );
}

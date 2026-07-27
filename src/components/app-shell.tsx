"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BookOpen,
  Calculator,
  ClipboardCheck,
  Columns3,
  Compass,
  IndianRupee,
  LayoutDashboard,
  MapPin,
  Menu,
  Pill,
  Rotate3D,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UploadCloud,
  UserCircle,
  X,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";

import { navItems } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const icons: Record<string, LucideIcon> = {
  Activity,
  BookOpen,
  Calculator,
  ClipboardCheck,
  Columns3,
  Compass,
  IndianRupee,
  LayoutDashboard,
  MapPin,
  Pill,
  Rotate3d: Rotate3D,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UploadCloud,
  UserCircle,
};

const mobileNav = navItems.filter((item) => ["/", "/assessment", "/explore-clinics", "/ht-plan", "/admin"].includes(item.href));

const navGroups: Array<{ label: string; hrefs: readonly string[] }> = [
  { label: "Start", hrefs: ["/", "/assessment", "/profile"] },
  { label: "Assess", hrefs: ["/upload-photos", "/photo-assessment", "/baldness-view", "/graft-calculator"] },
  { label: "Compare", hrefs: ["/ht-plan", "/explore-clinics", "/clinic-compare", "/cost-estimator", "/doctor-finder"] },
  { label: "Prepare", hrefs: ["/pre-op-guide", "/post-op-tracker", "/medication-tracker", "/learn", "/admin"] },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-white/10 bg-[#07090b]/90 p-4 backdrop-blur-2xl lg:block">
        <Brand />
        <nav className="mt-6 h-[calc(100vh-11.5rem)] space-y-5 overflow-y-auto pr-1">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase text-white/35">{group.label}</p>
              <div className="space-y-1">
                {navItems
                  .filter((item) => group.hrefs.includes(item.href))
                  .map((item) => {
                    const Icon = icons[item.icon] ?? Compass;
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition hover:bg-white/[0.06] hover:text-white",
                          active && "bg-white/[0.09] text-white shadow-glow",
                        )}
                      >
                        <Icon className={cn("size-4", active ? "text-teal" : "text-muted-foreground group-hover:text-teal")} />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
              </div>
            </div>
          ))}
        </nav>
        <div className="absolute bottom-4 left-4 right-4 rounded-lg border border-teal/20 bg-teal/10 p-4">
          <Badge variant="teal">Guest mode ready</Badge>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            Create a free profile to save assessments, photos, clinic shortlists, planning reports, and recovery logs.
          </p>
        </div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-white/10 bg-black/50 px-4 py-3 backdrop-blur-2xl lg:hidden">
        <div className="flex items-center justify-between">
          <Brand compact />
          <Button variant="outline" size="icon" onClick={() => setOpen(true)} aria-label="Open navigation">
            <Menu />
          </Button>
        </div>
      </header>

      {open ? (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xl lg:hidden">
          <div className="absolute right-0 top-0 h-full w-[88vw] max-w-sm border-l border-white/10 bg-[#080b0f] p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <Brand compact />
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close navigation">
                <X />
              </Button>
            </div>
            <nav className="mt-6 grid max-h-[calc(100vh-6rem)] gap-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = icons[item.icon] ?? Compass;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-white/[0.06] hover:text-white",
                      pathname === item.href && "bg-white/[0.09] text-white",
                    )}
                  >
                    <Icon className="size-4 text-teal" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      ) : null}

      <main className="pb-24 lg:ml-72 lg:pb-0">
        <div className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-black/70 px-2 py-2 backdrop-blur-2xl lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {mobileNav.map((item) => {
            const Icon = icons[item.icon] ?? Compass;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-[10px] font-medium text-muted-foreground",
                  active && "bg-white/[0.08] text-white",
                )}
              >
                <Icon className={cn("size-4", active ? "text-gold" : "text-teal")} />
                <span className="max-w-full truncate">{item.label.replace("Try Free ", "").replace("Explore ", "")}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3">
      <div className="grid size-11 place-items-center rounded-lg border border-gold/30 bg-gold/10 shadow-gold">
        <Compass className="size-5 text-gold" />
      </div>
      <div>
        <div className={cn("font-semibold tracking-wide text-white", compact ? "text-base" : "text-xl")}>HT Compass</div>
        {!compact ? <div className="text-xs text-muted-foreground">Plan with clarity</div> : null}
      </div>
    </Link>
  );
}

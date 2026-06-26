import { AlertTriangle, Database, ShieldCheck } from "lucide-react";

import { SAFETY_DISCLAIMER } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export function DisclaimerBanner({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-amber-300/20 bg-amber-300/10 p-4", className)}>
      <div className="flex gap-3">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-200" />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-amber-100">Educational planning support only</p>
            <Badge variant="amber">Needs doctor confirmation</Badge>
          </div>
          {!compact ? <p className="mt-2 text-xs leading-5 text-amber-50/80">{SAFETY_DISCLAIMER}</p> : null}
        </div>
      </div>
    </div>
  );
}

export function DataHonestyStrip({ className }: { className?: string }) {
  return (
    <div className={cn("grid gap-3 rounded-2xl border border-white/10 bg-white/[0.035] p-4 sm:grid-cols-2", className)}>
      <div className="flex gap-3">
        <Database className="mt-0.5 size-5 text-teal" />
        <div>
          <p className="text-sm font-semibold text-white">Data honesty rule</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Ratings, reviews, exact prices, doctor involvement, and outcomes stay hidden or labeled until verified or synced from trusted sources.
          </p>
        </div>
      </div>
      <div className="flex gap-3">
        <ShieldCheck className="mt-0.5 size-5 text-gold" />
        <div>
          <p className="text-sm font-semibold text-white">Privacy-first photo handling</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Guest uploads are temporary in this demo. Registered storage, export, and deletion are ready for Supabase integration.
          </p>
        </div>
      </div>
    </div>
  );
}

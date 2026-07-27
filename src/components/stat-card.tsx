import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  icon: Icon,
  label,
  value,
  tone = "teal",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  tone?: "teal" | "gold" | "emerald" | "blue" | "amber";
}) {
  const colors = {
    teal: "text-teal bg-teal/10 border-teal/20",
    gold: "text-gold bg-gold/10 border-gold/20",
    emerald: "text-emerald bg-emerald/10 border-emerald/20",
    blue: "text-sky-300 bg-sky-400/10 border-sky-300/20",
    amber: "text-amber-200 bg-amber-300/10 border-amber-300/20",
  };

  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div className={cn("grid size-12 place-items-center rounded-xl border", colors[tone])}>
          <Icon className="size-5" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">{label}</p>
          <p className="mt-1 text-xl font-semibold text-white">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

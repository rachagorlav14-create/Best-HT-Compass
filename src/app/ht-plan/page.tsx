import { HTPlanDashboard } from "@/components/features/planning-suite";
import { PageHeader } from "@/components/page-header";

export default function HTPlanPage() {
  return (
    <>
      <PageHeader eyebrow="Planning dashboard" title="HT plan" description="Combine profile, uploaded photo status, stage, graft estimate, 360° map, cost, clinic filters, pre-op checklist, and recovery plan." />
      <HTPlanDashboard />
    </>
  );
}

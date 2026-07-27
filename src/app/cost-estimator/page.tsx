import { CostEstimator } from "@/components/features/cost-estimator";
import { PageHeader } from "@/components/page-header";

export default function CostEstimatorPage() {
  return (
    <>
      <PageHeader eyebrow="Budget planning" title="Cost estimator" description="Build low, practical, and high budget ranges across grafts, clinic pricing, add-ons, medicines, travel, hotel, and follow-up." />
      <CostEstimator />
    </>
  );
}

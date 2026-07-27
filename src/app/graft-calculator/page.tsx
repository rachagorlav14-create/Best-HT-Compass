import { GraftCalculator } from "@/components/features/graft-calculator";
import { PageHeader } from "@/components/page-header";

export default function GraftCalculatorPage() {
  return (
    <>
      <PageHeader eyebrow="Graft model" title="Graft calculator" description="Estimate low, practical, and high-density graft ranges with area-wise splits and donor safety warnings." />
      <GraftCalculator />
    </>
  );
}

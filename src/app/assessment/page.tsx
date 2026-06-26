import { AssessmentFlow } from "@/components/features/assessment-flow";
import { PageHeader } from "@/components/page-header";

export default function AssessmentPage() {
  return (
    <>
      <PageHeader eyebrow="Guest journey" title="Try free photo assessment" description="Generate a preliminary educational stage and graft estimate with transparent confidence, risk flags, and next steps." />
      <AssessmentFlow />
    </>
  );
}

import { AssessmentFlow } from "@/components/features/assessment-flow";
import { PageHeader } from "@/components/page-header";

export default function PhotoAssessmentPage() {
  return (
    <>
      <PageHeader eyebrow="AI photo assessment" title="Preliminary AI-assisted result" description="Mock analysis is clearly labeled until OpenAI Vision, Google Vertex AI, or a custom image model is connected." />
      <AssessmentFlow />
    </>
  );
}

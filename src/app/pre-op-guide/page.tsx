import { PreOpGuide } from "@/components/features/planning-suite";
import { PageHeader } from "@/components/page-header";

export default function PreOpGuidePage() {
  return (
    <>
      <PageHeader eyebrow="Before surgery" title="Pre-op guide" description="Day-wise preparation for medical review, tests if advised, medicines, travel, payment, consent, and surgeon questions." />
      <PreOpGuide />
    </>
  );
}

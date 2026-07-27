import { ClinicCompare } from "@/components/features/clinic-compare";
import { PageHeader } from "@/components/page-header";

export default function ClinicComparePage() {
  return (
    <>
      <PageHeader eyebrow="Shortlist" title="Clinic compare" description="Compare 2-5 clinics across price, city, procedure, doctor involvement, follow-up, verification, red flags, and profile match." />
      <ClinicCompare />
    </>
  );
}

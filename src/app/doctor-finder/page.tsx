import { DoctorFinder } from "@/components/features/doctor-finder";
import { PageHeader } from "@/components/page-header";

export default function DoctorFinderPage() {
  return (
    <>
      <PageHeader eyebrow="Doctor profiles" title="Doctor finder" description="Doctor profiles show verification and data confidence instead of unsupported ranking or reputation claims." />
      <DoctorFinder />
    </>
  );
}

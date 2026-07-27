import { ClinicDirectory } from "@/components/features/clinic-directory";
import { PageHeader } from "@/components/page-header";

export default function ExploreClinicsPage() {
  return (
    <>
      <PageHeader eyebrow="Clinic directory" title="Explore clinics" description="Discover India and worldwide sample/sync-ready clinic profiles with data confidence, verification, and Google Places architecture." />
      <ClinicDirectory />
    </>
  );
}

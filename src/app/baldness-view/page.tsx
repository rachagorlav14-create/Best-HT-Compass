import { BaldnessView360 } from "@/components/features/planning-suite";
import { PageHeader } from "@/components/page-header";

export default function BaldnessViewPage() {
  return (
    <>
      <PageHeader eyebrow="360° planning" title="360° baldness view" description="Rotate through front, temples, top, crown, and donor views with color-coded educational overlays." />
      <BaldnessView360 />
    </>
  );
}

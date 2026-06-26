import { MedicationTracker } from "@/components/features/planning-suite";
import { PageHeader } from "@/components/page-header";

export default function MedicationTrackerPage() {
  return (
    <>
      <PageHeader eyebrow="Doctor prescribed" title="Medication tracker" description="Track prescribed medicines, doses, frequency, reminders, side effects, and doctor instructions." />
      <MedicationTracker />
    </>
  );
}

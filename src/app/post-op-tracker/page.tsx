import { PostOpTracker } from "@/components/features/planning-suite";
import { PageHeader } from "@/components/page-header";

export default function PostOpTrackerPage() {
  return (
    <>
      <PageHeader eyebrow="Recovery" title="Post-op tracker" description="Track daily recovery, symptoms, photos, medicines, washes, notes, and urgent alert symptoms." />
      <PostOpTracker />
    </>
  );
}

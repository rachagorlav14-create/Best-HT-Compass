import { ProfileForm } from "@/components/features/profile-form";
import { PageHeader } from "@/components/page-header";

export default function ProfilePage() {
  return (
    <>
      <PageHeader eyebrow="Registered journey" title="My profile" description="Capture the consultation-ready details a surgeon or dermatologist will usually need before planning hair restoration." />
      <ProfileForm />
    </>
  );
}

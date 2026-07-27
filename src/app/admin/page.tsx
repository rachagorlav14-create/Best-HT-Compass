import { AdminDashboard } from "@/components/features/planning-suite";
import { PageHeader } from "@/components/page-header";

export default function AdminPage() {
  return (
    <>
      <PageHeader eyebrow="Admin" title="Admin dashboard" description="Manage clinics, doctors, prices, content, verification, CSV imports, Google Places sync, disclaimers, and audit logs." />
      <AdminDashboard />
    </>
  );
}

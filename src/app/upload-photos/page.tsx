import { PhotoUploadFlow } from "@/components/features/photo-upload";
import { PageHeader } from "@/components/page-header";

export default function UploadPhotosPage() {
  return (
    <>
      <PageHeader eyebrow="Photo upload" title="Upload scalp photos" description="Use clear views for front hairline, temples, top, crown, donor area, and optional beard donor assessment." />
      <PhotoUploadFlow />
    </>
  );
}

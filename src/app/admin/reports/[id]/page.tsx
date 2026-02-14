import { ReportDetailClient } from "./ReportDetailClient";

export default async function ReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  return <ReportDetailClient reportId={resolvedParams.id} />;
}

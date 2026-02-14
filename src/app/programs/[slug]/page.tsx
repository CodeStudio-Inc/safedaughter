import ClientProgramDetail from "@/app/programs/client-program-detail";

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <ClientProgramDetail slug={slug} />;
}

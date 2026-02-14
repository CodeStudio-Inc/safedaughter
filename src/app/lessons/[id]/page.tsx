import ClientLessonPage from "@/app/lessons/[id]/ClientLessonPage";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <ClientLessonPage id={id} />;
}

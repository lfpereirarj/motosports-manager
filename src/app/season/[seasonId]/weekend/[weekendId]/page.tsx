import { redirect } from "next/navigation";

export default async function WeekendRedirectPage({
  params,
}: {
  params: Promise<{ seasonId: string; weekendId: string }>;
}) {
  const { seasonId, weekendId } = await params;
  redirect(`/season/${seasonId}/weekend/${weekendId}/practice`);
}

import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function WeekendLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ seasonId: string; weekendId: string }>;
}) {
  const { seasonId, weekendId } = await params;

  const weekend = await prisma.raceWeekend.findUnique({
    where: { id: weekendId },
  });

  if (!weekend) return notFound();

  return (
    <div className="flex flex-col h-screen">
      {/* Header de Navegação do Fim de Semana */}
      <header className="border-b border-border bg-card p-4 flex items-center justify-between">
        <div>
          <Link
            href={`/season/${seasonId}`}
            className="text-sm text-muted-foreground hover:text-primary"
          >
            ← Equipe
          </Link>
          <h1 className="text-xl font-bold mt-1">
            R{weekend.raceOrder}: {weekend.trackName}
          </h1>
        </div>
        <nav className="flex gap-2">
          <Button
            asChild
            variant={weekend.status === "PRACTICE" ? "default" : "outline"}
            size="sm"
          >
            <Link href={`/season/${seasonId}/weekend/${weekendId}/practice`}>
              1. Treino
            </Link>
          </Button>
          <Button
            asChild
            variant={weekend.status === "QUALIFYING" ? "default" : "outline"}
            size="sm"
          >
            <Link href={`/season/${seasonId}/weekend/${weekendId}/qualifying`}>
              2. Classif.
            </Link>
          </Button>
          <Button
            asChild
            variant={weekend.status === "LIVE" ? "default" : "outline"}
            size="sm"
          >
            <Link href={`/season/${seasonId}/weekend/${weekendId}/live`}>
              3. Corrida
            </Link>
          </Button>
        </nav>
      </header>

      {/* Conteúdo da Página (Practice, Qualifying, Live) */}
      <main className="flex-1 p-8 overflow-y-auto bg-background">
        {children}
      </main>
    </div>
  );
}

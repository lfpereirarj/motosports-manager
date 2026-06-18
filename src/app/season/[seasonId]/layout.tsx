import { prisma } from "@/lib/db";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";

export default async function SeasonLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ seasonId: string }>;
}) {
  // Await nos params
  const { seasonId } = await params;

  const season = await prisma.season.findUnique({
    where: { id: seasonId },
    include: {
      weekends: {
        orderBy: { raceOrder: "asc" },
      },
    },
  });

  if (!season) return notFound();

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card flex flex-col p-4 gap-6">
        <div>
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:text-primary"
          >
            ← Voltar
          </Link>
          <h2 className="text-lg font-bold mt-2 truncate">{season.name}</h2>
          <p className="text-xs text-muted-foreground">{season.category}</p>
        </div>

        <nav className="flex flex-col gap-2">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
            Gestão
          </h3>
          <Button asChild variant="secondary" className="w-full justify-start">
            <Link href={`/season/${season.id}`}>Equipes e Pilotos</Link>
          </Button>
        </nav>

        <nav className="flex flex-col gap-2 flex-1">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
            Fins de Semana
          </h3>
          {season.weekends.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Nenhuma corrida criada.
            </p>
          ) : (
            season.weekends.map((weekend) => (
              <Button
                asChild
                key={weekend.id}
                variant="ghost"
                className="w-full justify-start text-sm"
              >
                <Link href={`/season/${season.id}/weekend/${weekend.id}`}>
                  R{weekend.raceOrder}: {weekend.trackName}
                </Link>
              </Button>
            ))
          )}
        </nav>
      </aside>

      {/* Conteúdo Principal */}
      <main className="flex-1 p-8 overflow-y-auto">{children}</main>
    </div>
  );
}

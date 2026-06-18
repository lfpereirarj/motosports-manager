import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function LiveDashboardPage({
  params,
}: {
  params: Promise<{ seasonId: string; weekendId: string }>;
}) {
  const { seasonId, weekendId } = await params;

  const weekend = await prisma.raceWeekend.findUnique({
    where: { id: weekendId },
    include: {
      weatherForecasts: true,
      driversData: {
        include: {
          driver: true,
          plannedStints: {
            orderBy: { stintOrder: "asc" },
          },
        },
      },
    },
  });

  if (!weekend) return notFound();

  // Ordena os pilotos pela posição de grid
  const sortedDrivers = [...weekend.driversData].sort(
    (a, b) => a.gridPosition - b.gridPosition,
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Painel de Corrida (Live)</h1>
          <p className="text-muted-foreground">
            Estratégia gerada pelo motor matemático.
          </p>
        </div>
        <Badge variant="destructive" className="text-sm py-1 px-3">
          {" "}
          volta atual: 1 / {weekend.totalLaps}
        </Badge>
      </div>

      {/* Resumo do Fim de Semana */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pista
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-bold">{weekend.trackName}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pit Stop Médio
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-bold">{weekend.pitStopDuration}s</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pneus Disponíveis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-bold">{weekend.availableTires}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Previsão de Clima
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {weekend.weatherForecasts.map((w) => (
              <p key={w.id} className="text-xs">
                <span className="font-bold">
                  V{w.startLap}-{w.endLap}:
                </span>{" "}
                {w.weatherType} ({w.wetnessLevel}%)
              </p>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Tabela de Estratégia */}
      <Card>
        <CardHeader>
          <CardTitle>Plano de Paradas (Stints Planejados)</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableCaption>
              Se a volta de pit planejada conflitar com a do parceiro de equipe,
              o algoritmo Anti-Double Stack já aplicou a correção.
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Grid</TableHead>
                <TableHead>Piloto</TableHead>
                <TableHead>Stint</TableHead>
                <TableHead>Pneu</TableHead>
                <TableHead className="text-center">Voltas</TableHead>
                <TableHead className="text-right">Combustível</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedDrivers.map((driverData) =>
                driverData.plannedStints.map((stint, idx) => (
                  <TableRow
                    key={stint.id}
                    className={idx === 0 ? "border-t-2 border-border" : ""}
                  >
                    {idx === 0 && (
                      <>
                        <TableCell
                          rowSpan={driverData.plannedStints.length}
                          className="font-bold"
                        >
                          {driverData.gridPosition}
                        </TableCell>
                        <TableCell
                          rowSpan={driverData.plannedStints.length}
                          className="font-medium"
                        >
                          {driverData.driver.name}
                          <span className="block text-xs text-muted-foreground font-normal">
                            Smooth: {driverData.driver.smoothness}
                          </span>
                        </TableCell>
                      </>
                    )}
                    <TableCell>
                      <Badge variant="outline">S{stint.stintOrder}</Badge>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`font-semibold ${stint.tireType.includes("Soft") ? "text-red-500" : stint.tireType.includes("Medium") ? "text-yellow-500" : "text-blue-500"}`}
                      >
                        {stint.tireType}
                      </span>
                    </TableCell>
                    <TableCell className="text-center font-mono">
                      {stint.startLap} → {stint.endLap}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {stint.fuelLoaded.toFixed(1)}
                    </TableCell>
                  </TableRow>
                )),
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

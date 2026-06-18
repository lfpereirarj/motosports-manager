import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { saveQualifyingData } from "@/actions/weekend-actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Link from "next/link";

export default async function QualifyingPage({
  params,
}: {
  params: Promise<{ seasonId: string; weekendId: string }>;
}) {
  const { seasonId, weekendId } = await params;

  const weekend = await prisma.raceWeekend.findUnique({
    where: { id: weekendId },
    include: {
      driversData: { include: { driver: true } },
    },
  });

  const season = await prisma.season.findUnique({
    where: { id: seasonId },
    include: { teams: { include: { drivers: true } } },
  });

  if (!weekend || !season) return notFound();

  // Pegar pilotos titulares da equipe do usuário
  const userTeam = season.teams[0];
  const userDrivers = userTeam
    ? userTeam.drivers.filter((d) => !d.isReserve)
    : [];

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">Classificação (Qualifying)</h1>
        <p className="text-muted-foreground">
          Insira os tempos e o grid. A calculadora será executada ao salvar.
        </p>
      </div>

      <form
        action={saveQualifyingData.bind(null, weekendId, seasonId)}
        className="space-y-6"
      >
        <Card>
          <CardHeader>
            <CardTitle>Tempo da Pole (CPU)</CardTitle>
            <CardDescription>Tempo em segundos. Ex: 78.450</CardDescription>
          </CardHeader>
          <CardContent>
            <Input
              name="cpuPoleTime"
              type="number"
              step="0.001"
              defaultValue={weekend.cpuPoleTime}
              required
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Grid dos seus Pilotos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {userDrivers.map((driver) => (
              <div
                key={driver.id}
                className="flex gap-4 items-end border-b border-border pb-4 last:border-0"
              >
                <input type="hidden" name="driverId" value={driver.id} />
                <div className="flex-1">
                  <Label className="text-xs">Piloto</Label>
                  <div className="font-semibold h-10 flex items-center">
                    {driver.name}
                  </div>
                </div>
                <div className="w-24 space-y-1">
                  <Label className="text-xs">Pos. Grid</Label>
                  <Input
                    name={`grid_${driver.id}`}
                    type="number"
                    min={1}
                    defaultValue={1}
                    required
                  />
                </div>
                <div className="w-32 space-y-1">
                  <Label className="text-xs">Tempo (s)</Label>
                  <Input
                    name={`time_${driver.id}`}
                    type="number"
                    step="0.001"
                    defaultValue={80.0}
                    required
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Previsão de Chuva */}
        <Card>
          <CardHeader>
            <CardTitle>Previsão de Chuva</CardTitle>
            <CardDescription>
              Deixe em branco se for corrida seca (0%).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="grid grid-cols-4 gap-2 items-end">
                <div className="space-y-1">
                  <Label className="text-xs">Volta Início</Label>
                  <Input
                    name="weatherStart"
                    type="number"
                    defaultValue={i === 0 ? 1 : ""}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Volta Fim</Label>
                  <Input
                    name="weatherEnd"
                    type="number"
                    defaultValue={i === 0 ? weekend.totalLaps : ""}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Umidade (%)</Label>
                  <Input name="weatherWetness" type="number" defaultValue={0} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Tipo</Label>
                  <input type="hidden" name="weatherType" value="DRY" />
                  <Select name={`weatherType_${i}`} defaultValue="DRY">
                    <SelectTrigger>
                      <SelectValue placeholder="Tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DRY">Seco</SelectItem>
                      <SelectItem value="DRIZZLE">Garoa</SelectItem>
                      <SelectItem value="LIGHT_RAIN">Chuva Leve</SelectItem>
                      <SelectItem value="HEAVY_RAIN">Chuva Forte</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href={`/season/${seasonId}/weekend/${weekendId}/practice`}>
              Voltar
            </Link>
          </Button>
          <Button type="submit" size="lg">
            Calcular Estratégia e Ir para Corrida
          </Button>
        </div>
      </form>
    </div>
  );
}

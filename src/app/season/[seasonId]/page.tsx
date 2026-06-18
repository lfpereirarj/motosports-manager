import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import {
  createTeam,
  createDriver,
  saveCar,
  createRaceWeekend,
} from "@/actions/season-actions";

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
import { Separator } from "@/components/ui/separator";

export default async function SeasonOverviewPage({
  params,
}: {
  params: Promise<{ seasonId: string }>;
}) {
  const { seasonId } = await params;

  const season = await prisma.season.findUnique({
    where: { id: seasonId },
    include: {
      teams: {
        include: {
          drivers: true,
          cars: true,
        },
      },
      weekends: true,
    },
  });

  if (!season) return notFound();

  // Verifica se já existe uma equipe criada
  const hasTeam = season.teams.length > 0;
  const myTeam = season.teams[0]; // A primeira (e única) equipe

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Gestão de Temporada</h1>
        <p className="text-muted-foreground">
          Adicione sua equipe, pilotos e configure o carro.
        </p>
      </div>

      {/* Formulário de Nova Equipe - SÓ APARECE SE NÃO TIVER EQUIPE */}
      {!hasTeam ? (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Criar Minha Equipe</CardTitle>
            <CardDescription>
              Você controlará esta equipe durante o campeonato.
            </CardDescription>
          </CardHeader>
          <form action={createTeam.bind(null, season.id)}>
            <CardContent className="flex gap-4 items-end">
              <div className="flex-1 space-y-2">
                <Label htmlFor="team-name">Nome da Equipe</Label>
                <Input
                  id="team-name"
                  name="name"
                  placeholder="Ex: Scuderia Ferrari"
                  required
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit">Criar Equipe</Button>
            </CardFooter>
          </form>
        </Card>
      ) : (
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold">Equipe: {myTeam.name}</h2>
            <p className="text-sm text-muted-foreground">
              Gerencie seus pilotos e carro abaixo.
            </p>
          </div>
          {/* Botão para criar a primeira corrida se não existir nenhuma */}
          {season.weekends.length === 0 && (
            <form
              action={createRaceWeekend.bind(
                null,
                season.id,
                season.currentRaceIndex + 1,
              )}
            >
              <Button type="submit" variant="default">
                Iniciar Próxima Corrida (R{season.currentRaceIndex + 1})
              </Button>
            </form>
          )}
        </div>
      )}

      <Separator />

      {/* Lista de Equipes (Sempre mostra a equipe atual) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {season.teams.map((team) => (
          <Card key={team.id} className="bg-card border-border">
            <CardHeader>
              <CardTitle>{team.name}</CardTitle>
              <CardDescription>
                Configure os pilotos e o carro desta equipe.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Pilotos da Equipe */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold uppercase text-muted-foreground">
                  Pilotos
                </h3>
                {team.drivers.map((driver) => (
                  <div
                    key={driver.id}
                    className="text-sm border border-border rounded-md p-3 bg-background flex justify-between items-center"
                  >
                    <span className="font-medium">{driver.name}</span>
                    <div className="flex gap-4 text-muted-foreground text-xs">
                      <span>Smooth: {driver.smoothness}</span>
                      <span>Adapt: {driver.adaptability}</span>
                    </div>
                  </div>
                ))}

                {/* Form Adicionar Piloto */}
                <form
                  action={createDriver.bind(null, team.id, season.id)}
                  className="grid grid-cols-2 gap-2 p-3 border border-dashed rounded-md"
                >
                  <Input
                    name="name"
                    placeholder="Nome do Piloto"
                    required
                    className="col-span-2"
                  />
                  <Input
                    name="smoothness"
                    type="number"
                    min={1}
                    max={20}
                    placeholder="Smoothness (1-20)"
                    required
                  />
                  <Input
                    name="adaptability"
                    type="number"
                    min={1}
                    max={20}
                    placeholder="Adaptability (1-20)"
                    required
                  />
                  <Button
                    type="submit"
                    size="sm"
                    variant="secondary"
                    className="col-span-2"
                  >
                    + Add Piloto
                  </Button>
                </form>
              </div>

              <Separator />

              {/* Carro da Equipe */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold uppercase text-muted-foreground">
                  Confiabilidade do Carro
                </h3>
                <form
                  action={saveCar.bind(null, team.id, season.id)}
                  className="grid grid-cols-2 gap-2"
                >
                  <div className="space-y-1">
                    <Label className="text-xs">Engine (%)</Label>
                    <Input
                      name="engineReliability"
                      type="number"
                      min={0}
                      max={100}
                      defaultValue={team.cars[0]?.engineReliability ?? 90}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Gearbox (%)</Label>
                    <Input
                      name="gearboxReliability"
                      type="number"
                      min={0}
                      max={100}
                      defaultValue={team.cars[0]?.gearboxReliability ?? 90}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Brakes (%)</Label>
                    <Input
                      name="brakesReliability"
                      type="number"
                      min={0}
                      max={100}
                      defaultValue={team.cars[0]?.brakesReliability ?? 90}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Suspension (%)</Label>
                    <Input
                      name="suspensionReliability"
                      type="number"
                      min={0}
                      max={100}
                      defaultValue={team.cars[0]?.suspensionReliability ?? 90}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Front Wing (%)</Label>
                    <Input
                      name="frontWingReliability"
                      type="number"
                      min={0}
                      max={100}
                      defaultValue={team.cars[0]?.frontWingReliability ?? 90}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Rear Wing (%)</Label>
                    <Input
                      name="rearWingReliability"
                      type="number"
                      min={0}
                      max={100}
                      defaultValue={team.cars[0]?.rearWingReliability ?? 90}
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    size="sm"
                    variant="secondary"
                    className="col-span-2 mt-2"
                  >
                    Salvar Carro
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

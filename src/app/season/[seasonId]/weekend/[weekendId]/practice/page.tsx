import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { savePracticeData } from "@/actions/weekend-actions";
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Link from "next/link";

const ALL_TIRES = [
  "Ultrasoft",
  "Supersoft",
  "Soft",
  "Medium",
  "Hard",
  "Inters",
  "Wets",
];

export default async function PracticePage({
  params,
}: {
  params: Promise<{ seasonId: string; weekendId: string }>;
}) {
  const { seasonId, weekendId } = await params;

  const weekend = await prisma.raceWeekend.findUnique({
    where: { id: weekendId },
  });

  if (!weekend) return notFound();

  const selectedTires = weekend.availableTires?.split(", ") || [];

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Treino Livre (Practice)</h1>
        <p className="text-muted-foreground">
          Rode 3 voltas no jogo com um pneu e anote o desgaste.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Configurações da Pista</CardTitle>
          <CardDescription>
            O sistema usará estas informações para calcular a degradação de
            todos os pneus.
          </CardDescription>
        </CardHeader>
        <form action={savePracticeData.bind(null, weekendId, seasonId)}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="trackName">Nome do Circuito</Label>
              <Input
                id="trackName"
                name="trackName"
                defaultValue={weekend.trackName}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="totalLaps">Total de Voltas</Label>
                <Input
                  id="totalLaps"
                  name="totalLaps"
                  type="number"
                  min={1}
                  defaultValue={weekend.totalLaps}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pitStopDuration">Duração do Pit Stop (s)</Label>
                <Input
                  id="pitStopDuration"
                  name="pitStopDuration"
                  type="number"
                  step="0.1"
                  defaultValue={weekend.pitStopDuration}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="trackBaseDegradation">
                  Desgaste por Volta (%)
                </Label>
                <Input
                  id="trackBaseDegradation"
                  name="trackBaseDegradation"
                  type="number"
                  step="0.1"
                  defaultValue={weekend.trackBaseDegradation}
                  required
                />
              </div>
              {/* NOVO CAMPO: Qual pneu foi testado */}
              <div className="space-y-2">
                <Label htmlFor="testedTire">Pneu Testado</Label>
                <input
                  type="hidden"
                  name="testedTire"
                  id="testedTire-input"
                  value={weekend.testedTire || "Soft"}
                />
                <Select
                  name="testedTire"
                  defaultValue={weekend.testedTire || "Soft"}
                >
                  <SelectTrigger id="testedTire">
                    <SelectValue placeholder="Selecione o pneu" />
                  </SelectTrigger>
                  <SelectContent>
                    {ALL_TIRES.map((tire) => (
                      <SelectItem key={tire} value={tire}>
                        {tire}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Ex: Se rodou com Medium e perdeu 2% por volta, digite 2.0 e
              selecione Medium. O sistema calcula o resto!
            </p>

            {/* Pneus Disponíveis */}
            <div className="space-y-2">
              <Label>Pneus Disponíveis no Fim de Semana</Label>
              <div className="grid grid-cols-3 gap-2 p-3 border border-border rounded-md">
                {ALL_TIRES.map((tire) => (
                  <div key={tire} className="flex items-center space-x-2">
                    <Checkbox
                      id={tire}
                      name="tires"
                      value={tire}
                      defaultChecked={selectedTires.includes(tire)}
                    />
                    <Label
                      htmlFor={tire}
                      className="text-sm font-normal cursor-pointer"
                    >
                      {tire}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" asChild>
              <Link href={`/season/${seasonId}`}>Voltar</Link>
            </Button>
            <Button type="submit">Salvar e Ir para Classificação</Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

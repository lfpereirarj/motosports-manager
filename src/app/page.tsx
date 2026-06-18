import Link from "next/link";
import { getSeasons, createSeason } from "@/actions/season-actions";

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

export default async function Home() {
  const seasons = await getSeasons();

  return (
    <main className="container mx-auto p-8 min-h-screen">
      <div className="flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Motorsport Strategist
          </h1>
          <p className="text-muted-foreground">
            Selecione ou crie um campeonato para iniciar.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Formulário de Criação */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Nova Temporada</CardTitle>
              <CardDescription>
                Crie um novo save de campeonato local.
              </CardDescription>
            </CardHeader>
            <form action={createSeason}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome do Campeonato</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="Ex: My Driver Career 2024"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Categoria</Label>
                  <Input
                    id="category"
                    name="category"
                    placeholder="Ex: F1, F2, Formula E"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="totalRaces">Total de Corridas</Label>
                  <Input
                    id="totalRaces"
                    name="totalRaces"
                    type="number"
                    min={1}
                    placeholder="Ex: 24"
                    required
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" className="w-full">
                  Criar Temporada
                </Button>
              </CardFooter>
            </form>
          </Card>

          {/* Lista de Temporadas Existentes */}
          <div className="md:col-span-2 space-y-4">
            <h2 className="text-xl font-semibold">Temporadas Salvas</h2>
            {seasons.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="py-10 text-center text-muted-foreground">
                  Nenhuma temporada encontrada. Crie a primeira acima!
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {seasons.map((season) => (
                  <Link href={`/season/${season.id}`} key={season.id}>
                    <Card className="hover:border-primary transition-colors cursor-pointer h-full">
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                          {season.name}
                          <span className="text-xs font-normal text-muted-foreground bg-secondary px-2 py-1 rounded">
                            {season.category}
                          </span>
                        </CardTitle>
                        <CardDescription>
                          {season.totalRaces} Corridas - {season.teams.length}{" "}
                          Equipes
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          Criado em:{" "}
                          {new Date(season.createdAt).toLocaleDateString(
                            "pt-BR",
                          )}
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

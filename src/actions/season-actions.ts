"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

// Criar uma nova Temporada
export async function createSeason(formData: FormData) {
  const name = formData.get("name") as string;
  const category = formData.get("category") as string;
  const totalRaces = parseInt(formData.get("totalRaces") as string);

  if (!name || !category || isNaN(totalRaces)) return;

  await prisma.season.create({
    data: { name, category, totalRaces },
  });

  revalidatePath("/");
}

// Buscar todas as temporadas
export async function getSeasons() {
  return await prisma.season.findMany({
    orderBy: { createdAt: "desc" },
    include: { teams: true },
  });
}

// Criar uma Equipe
export async function createTeam(seasonId: string, formData: FormData) {
  const name = formData.get("name") as string;
  if (!name) return;

  await prisma.team.create({
    data: { name, seasonId },
  });

  revalidatePath(`/season/${seasonId}`);
}

// Criar um Piloto
export async function createDriver(
  teamId: string,
  seasonId: string,
  formData: FormData,
) {
  const name = formData.get("name") as string;
  const smoothness = parseInt(formData.get("smoothness") as string);
  const adaptability = parseInt(formData.get("adaptability") as string);

  if (!name || isNaN(smoothness) || isNaN(adaptability)) return;

  await prisma.driver.create({
    data: { name, smoothness, adaptability, teamId },
  });

  revalidatePath(`/season/${seasonId}`);
}

// Criar/Atualizar o Carro da Equipe
export async function saveCar(
  teamId: string,
  seasonId: string,
  formData: FormData,
) {
  const engine = parseFloat(formData.get("engineReliability") as string);
  const gearbox = parseFloat(formData.get("gearboxReliability") as string);
  const brakes = parseFloat(formData.get("brakesReliability") as string);
  const suspension = parseFloat(
    formData.get("suspensionReliability") as string,
  );
  const frontWing = parseFloat(formData.get("frontWingReliability") as string);
  const rearWing = parseFloat(formData.get("rearWingReliability") as string);

  if ([engine, gearbox, brakes, suspension, frontWing, rearWing].some(isNaN))
    return;

  // Como cada equipe terá 1 carro, usamos upsert
  const existingCar = await prisma.car.findFirst({ where: { teamId } });

  if (existingCar) {
    await prisma.car.update({
      where: { id: existingCar.id },
      data: {
        engineReliability: engine,
        gearboxReliability: gearbox,
        brakesReliability: brakes,
        suspensionReliability: suspension,
        frontWingReliability: frontWing,
        rearWingReliability: rearWing,
      },
    });
  } else {
    await prisma.car.create({
      data: {
        teamId,
        engineReliability: engine,
        gearboxReliability: gearbox,
        brakesReliability: brakes,
        suspensionReliability: suspension,
        frontWingReliability: frontWing,
        rearWingReliability: rearWing,
      },
    });
  }

  revalidatePath(`/season/${seasonId}`);
}

// Criar um novo Fim de Semana de Corrida
export async function createRaceWeekend(seasonId: string, raceOrder: number) {
  // Atualiza o índice atual da temporada
  await prisma.season.update({
    where: { id: seasonId },
    data: { currentRaceIndex: raceOrder },
  });

  // Cria o fim de semana
  const weekend = await prisma.raceWeekend.create({
    data: {
      seasonId,
      trackName: `Corrida ${raceOrder}`, // Nome temporário, pode ser editado depois
      raceOrder,
      totalLaps: 30, // Padrão temporário
    },
  });

  revalidatePath(`/season/${seasonId}`);
}

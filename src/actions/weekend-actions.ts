"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { calculateStrategies } from "@/lib/core-calculator";
import { TireType } from "@/lib/types";

export async function savePracticeData(
  weekendId: string,
  seasonId: string,
  formData: FormData,
) {
  const trackName = formData.get("trackName") as string;
  const totalLaps = parseInt(formData.get("totalLaps") as string);
  const pitStopDuration = parseFloat(formData.get("pitStopDuration") as string);
  const trackBaseDegradation = parseFloat(
    formData.get("trackBaseDegradation") as string,
  );
  const testedTire = formData.get("testedTire") as string;

  const tires = formData.getAll("tires") as string[];
  const availableTires = tires.join(", ");

  if (
    !trackName ||
    isNaN(totalLaps) ||
    isNaN(pitStopDuration) ||
    isNaN(trackBaseDegradation) ||
    tires.length === 0 ||
    !testedTire
  )
    return;

  await prisma.raceWeekend.update({
    where: { id: weekendId },
    data: {
      trackName,
      totalLaps,
      pitStopDuration,
      trackBaseDegradation,
      availableTires,
      testedTire, // Salva o pneu testado
      status: "QUALIFYING",
    },
  });

  revalidatePath(`/season/${seasonId}/weekend/${weekendId}/practice`);
  revalidatePath(`/season/${seasonId}/weekend/${weekendId}/qualifying`);
}

export async function saveQualifyingData(
  weekendId: string,
  seasonId: string,
  formData: FormData,
) {
  const cpuPoleTime = parseFloat(formData.get("cpuPoleTime") as string);
  if (isNaN(cpuPoleTime)) return;

  // 1. Atualiza o tempo da pole da CPU
  await prisma.raceWeekend.update({
    where: { id: weekendId },
    data: { cpuPoleTime, status: "LIVE" },
  });

  // 2. Salva os dados dos pilotos (Grid e Tempo)
  const driverIds = formData.getAll("driverId") as string[];
  for (const driverId of driverIds) {
    const gridPosition = parseInt(formData.get(`grid_${driverId}`) as string);
    const qualyTime = parseFloat(formData.get(`time_${driverId}`) as string);

    if (!isNaN(gridPosition) && !isNaN(qualyTime)) {
      // Como não criamos DriverRaceData no treino, criamos aqui ou atualizamos
      await prisma.driverRaceData.upsert({
        where: {
          raceWeekendId_driverId: { raceWeekendId: weekendId, driverId },
        },
        update: { gridPosition, qualyTime },
        create: { raceWeekendId: weekendId, driverId, gridPosition, qualyTime },
      });
    }
  }

  // 3. Salva a Previsão de Chuva
  await prisma.weatherForecast.deleteMany({
    where: { raceWeekendId: weekendId },
  });
  const weatherStarts = formData.getAll("weatherStart") as string[];
  weatherStarts.forEach((start, idx) => {
    const end = formData.getAll("weatherEnd")[idx] as string;
    const wetness = formData.getAll("weatherWetness")[idx] as string;
    const type = formData.getAll("weatherType")[idx] as string;

    if (start && end && wetness) {
      prisma.weatherForecast.create({
        data: {
          raceWeekendId: weekendId,
          startLap: parseInt(start),
          endLap: parseInt(end),
          wetnessLevel: parseInt(wetness),
          weatherType: type,
        },
      });
    }
  });

  // 4. Preparar dados para a Calculadora
  const weekend = await prisma.raceWeekend.findUnique({
    where: { id: weekendId },
    include: {
      weatherForecasts: true,
      driversData: { include: { driver: true } },
    },
  });

  if (!weekend) return;

  const availableTires = weekend.availableTires.split(", ") as TireType[];
  const testedTire = weekend.testedTire as TireType;

  const calcInput = {
    totalLaps: weekend.totalLaps,
    pitStopDuration: weekend.pitStopDuration,
    trackBaseDegradation: weekend.trackBaseDegradation,
    testedTire,
    availableTires,
    raceLength: "MEDIUM" as const, // Pode ser dinamizado depois
    cpuPoleTime,
    weather: weekend.weatherForecasts.map((w) => ({
      startLap: w.startLap,
      endLap: w.endLap,
      wetness: w.wetnessLevel,
    })),
    drivers: weekend.driversData.map((d) => ({
      id: d.driverId,
      name: d.driver.name,
      smoothness: d.driver.smoothness,
      adaptability: d.driver.adaptability,
      gridPosition: d.gridPosition,
      qualyTime: d.qualyTime,
    })),
  };

  // 5. RODAR O MOTOR MATEMÁTICO
  const strategies = calculateStrategies(calcInput);

  // 6. Salvar as estratégias geradas no banco
  for (const driverStrategy of strategies) {
    // Pula se a estratégia estiver vazia por algum motivo
    if (!driverStrategy || driverStrategy.length === 0) continue;

    const driverRaceData = await prisma.driverRaceData.findUnique({
      where: {
        raceWeekendId_driverId: {
          raceWeekendId: weekendId,
          driverId: driverStrategy[0].driverId,
        },
      },
    });

    if (driverRaceData) {
      await prisma.plannedStint.deleteMany({
        where: { driverRaceDataId: driverRaceData.id },
      });

      await prisma.plannedStint.createMany({
        data: driverStrategy.map((s) => ({
          driverRaceDataId: driverRaceData.id,
          stintOrder: s.stintOrder,
          tireType: s.tireType,
          startLap: s.startLap,
          endLap: s.endLap,
          fuelLoaded: s.fuelLoaded,
        })),
      });
    }
  }

  revalidatePath(`/season/${seasonId}/weekend/${weekendId}/qualifying`);
  revalidatePath(`/season/${seasonId}/weekend/${weekendId}/live`);

  // ADICIONE ESTA LINHA:
  redirect(`/season/${seasonId}/weekend/${weekendId}/live`);
}

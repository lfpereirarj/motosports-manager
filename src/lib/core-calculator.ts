import {
  TireType,
  TIRE_CLIFF_LIMITS,
  TIRE_DEGRADATION_MULTIPLIER,
  DRIVING_STYLE_MULTIPLIER,
  ENGINE_MODE_CONSUMPTION,
  FUEL_WEIGHT_COEFFICIENT,
} from "./types";

// Tipos de entrada para a calculadora
export interface CalculatorInput {
  totalLaps: number;
  pitStopDuration: number;
  trackBaseDegradation: number;
  testedTire: TireType;
  availableTires: TireType[];
  raceLength: "SHORT" | "MEDIUM" | "LONG";
  cpuPoleTime: number; // em segundos
  weather: { startLap: number; endLap: number; wetness: number }[];
  drivers: {
    id: string;
    name: string;
    smoothness: number;
    adaptability: number;
    gridPosition: number;
    qualyTime: number; // em segundos
  }[];
}

// Tipo de saída (Stint planejado)
export interface CalculatedStint {
  driverId: string;
  stintOrder: number;
  tireType: TireType;
  startLap: number;
  endLap: number;
  fuelLoaded: number;
}

// Função para calcular a degradação real baseada no pneu testado
function getRealBaseDegradation(trackBase: number, testedTire: TireType) {
  const testedMult = TIRE_DEGRADATION_MULTIPLIER[testedTire];
  const absoluteBase = trackBase / testedMult; // Acha a agressividade real da pista
  return absoluteBase;
}

// Simula uma volta
function simulateLap(
  input: CalculatorInput,
  lap: number,
  tire: TireType,
  fuelRemaining: number,
  driver: CalculatorInput["drivers"][0],
  style: keyof typeof DRIVING_STYLE_MULTIPLIER = "Neutral",
) {
  // 1. Ritmo Base
  let lapTime = driver.qualyTime;

  // 2. Penalidade de Pneu (Duros são mais lentos)
  if (tire === "Medium") lapTime += 0.75;
  if (tire === "Hard") lapTime += 1.5;

  // 3. Peso do Combustível
  const beta = FUEL_WEIGHT_COEFFICIENT[input.raceLength];
  lapTime += beta * fuelRemaining;

  // 4. Tráfego (Se largar >10, perde tempo nas primeiras voltas)
  if (driver.gridPosition > 10 && lap <= 5) {
    lapTime += Math.max(0, 1.5 - 0.3 * (lap - 1));
  }

  return lapTime;
}

export function calculateStrategies(
  input: CalculatorInput,
): CalculatedStint[][] {
  const absoluteBaseDeg = getRealBaseDegradation(
    input.trackBaseDegradation,
    input.testedTire,
  );
  const results: CalculatedStint[][] = [];

  const sortedDrivers = [...input.drivers].sort(
    (a, b) => a.gridPosition - b.gridPosition,
  );
  const plannedPitLapsP1: number[] = [];

  for (const driver of sortedDrivers) {
    let bestStrategy: CalculatedStint[] = [];
    let bestTime = Infinity;

    // Testar estratégias de 1 a 4 pits
    for (let numPits = 1; numPits <= 4; numPits++) {
      const stintsLenght = Math.floor(input.totalLaps / (numPits + 1));
      if (stintsLenght === 0) continue;

      const tire1 = input.availableTires[0];
      const tire2 = input.availableTires[1] || tire1;

      const strategy: CalculatedStint[] = [];
      let currentLap = 1;
      let totalRaceTime = 0;
      let isValid = true;

      for (let i = 0; i <= numPits; i++) {
        const stintEnd =
          i === numPits
            ? input.totalLaps
            : Math.min((i + 1) * stintsLenght, input.totalLaps);
        const tire = i % 2 === 0 ? tire1 : tire2;

        let fuelRemaining = stintEnd - currentLap + 1 + 1;
        let tireWear = 100;

        for (let lap = currentLap; lap <= stintEnd; lap++) {
          let lapTime = simulateLap(input, lap, tire, fuelRemaining, driver);

          const driverSmoothMod = 1.0 + (driver.smoothness - 10) / 20;
          const wearRate =
            (absoluteBaseDeg * TIRE_DEGRADATION_MULTIPLIER[tire]) /
            driverSmoothMod;
          tireWear -= wearRate;

          if (tireWear <= TIRE_CLIFF_LIMITS[tire]) {
            lapTime += 8.0;
            isValid = false;
          }

          fuelRemaining -= 0.9;
          if (fuelRemaining < 0) {
            lapTime += 20;
            isValid = false;
          }

          totalRaceTime += lapTime;

          if (
            sortedDrivers.indexOf(driver) === 1 &&
            plannedPitLapsP1.includes(lap)
          ) {
            if (lap > currentLap) totalRaceTime += 1.5;
          }
        }

        if (i < numPits) {
          totalRaceTime += input.pitStopDuration;
          if (sortedDrivers.indexOf(driver) === 0)
            plannedPitLapsP1.push(stintEnd);
        }

        strategy.push({
          driverId: driver.id,
          stintOrder: i + 1,
          tireType: tire,
          startLap: currentLap,
          endLap: stintEnd,
          fuelLoaded: stintEnd - currentLap + 1,
        });

        currentLap = stintEnd + 1;
      }

      if (isValid && totalRaceTime < bestTime) {
        bestTime = totalRaceTime;
        bestStrategy = strategy;
      }
    }

    // FALLBACK: Se nenhuma for válida (desgaste muito alto), força 2 stops
    if (bestStrategy.length === 0) {
      const numPits = 2;
      const stintsLenght = Math.floor(input.totalLaps / (numPits + 1));
      const tire1 = input.availableTires[0];
      const tire2 = input.availableTires[1] || tire1;

      for (let i = 0; i <= numPits; i++) {
        const stintEnd =
          i === numPits
            ? input.totalLaps
            : Math.min((i + 1) * stintsLenght, input.totalLaps);
        const tire = i % 2 === 0 ? tire1 : tire2;
        const startLap = i === 0 ? 1 : i * stintsLenght + 1;

        bestStrategy.push({
          driverId: driver.id,
          stintOrder: i + 1,
          tireType: tire,
          startLap: startLap,
          endLap: stintEnd,
          fuelLoaded: stintEnd - startLap + 1,
        });
      }
    }

    results.push(bestStrategy);
  }

  return results;
}

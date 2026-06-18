export type TireType =
  | "Ultrasoft"
  | "Supersoft"
  | "Soft"
  | "Medium"
  | "Hard"
  | "Inters"
  | "Wets";
export type DrivingStyle =
  | "Attack"
  | "Push"
  | "Neutral"
  | "Conserve"
  | "Back Up";
export type EngineMode =
  | "Super Overtake"
  | "Overtake"
  | "High"
  | "Normal"
  | "Low";
export type RaceLength = "SHORT" | "MEDIUM" | "LONG";
export type WeatherType = "DRY" | "DRIZZLE" | "LIGHT_RAIN" | "HEAVY_RAIN";

export const TIRE_CLIFF_LIMITS: Record<TireType, number> = {
  Ultrasoft: 20.0,
  Supersoft: 15.0,
  Soft: 10.0,
  Medium: 5.0,
  Hard: 0.0,
  Inters: 10.0, // Exemplo, pode ser ajustado
  Wets: 10.0,
};

export const TIRE_DEGRADATION_MULTIPLIER: Record<TireType, number> = {
  Ultrasoft: 1.2,
  Supersoft: 1.1,
  Soft: 1.0, // Referência padrão
  Medium: 0.8,
  Hard: 0.6,
  Inters: 1.0, // Calculado dinamicamente na chuva
  Wets: 0.8,
};

export const DRIVING_STYLE_MULTIPLIER: Record<DrivingStyle, number> = {
  Attack: 1.4,
  Push: 1.2,
  Neutral: 1.0,
  Conserve: 0.8,
  "Back Up": 0.6,
};

export const ENGINE_MODE_CONSUMPTION: Record<EngineMode, number> = {
  "Super Overtake": 1.45,
  Overtake: 1.35,
  High: 1.05,
  Normal: 0.9,
  Low: 0.8,
};

export const FUEL_WEIGHT_COEFFICIENT: Record<RaceLength, number> = {
  SHORT: 0.25,
  MEDIUM: 0.15,
  LONG: 0.1,
};

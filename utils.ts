// src/lib/utils.ts

/**
 * Smart rounding logic for cabinet fitting.
 * Rounds up if remainder ≥ 0.5, otherwise down.
 */
export function smartFit(spaceMM: number, unitMM: number): number {
  const exact = spaceMM / unitMM;
  const decimal = exact - Math.floor(exact);
  return decimal >= 0.5 ? Math.ceil(exact) : Math.floor(exact);
}

// /src/types/cabinet.ts
export interface CabinetSize {
  widthMM: number;
  heightMM: number;

  /** new required fields */
  pixelPitch: number; // mm
  powerTypical: number; // W/m²
  powerMax: number; // W/m²
  weightKG: number; // kilograms per module
}

export type CabinetModelMap = {
  [modelName: string]: CabinetSize;
};
export type CabinetData = {
  [brand: string]: CabinetModelMap;
};

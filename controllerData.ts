export interface Controller {
  name: string;
  maxWidth: number;
  maxHeight: number;
  maxPixels: number; // total pixel capacity (width × height)
}

export const controllers: Controller[] = [
  {
    name: "Novastar VX4S",
    maxWidth: 1920,
    maxHeight: 1200,
    maxPixels: 2_300_000,
  },
  {
    name: "Novastar TB3",
    maxWidth: 1920,
    maxHeight: 1080,
    maxPixels: 2_073_600,
  },
  {
    name: "Novastar MCTRL660",
    maxWidth: 2048,
    maxHeight: 1152,
    maxPixels: 2_360_000,
  },
  {
    name: "Colorlight Z6",
    maxWidth: 3840,
    maxHeight: 2160,
    maxPixels: 8_000_000,
  },
];

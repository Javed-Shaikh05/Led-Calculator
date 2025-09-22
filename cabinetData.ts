import { CabinetData } from "@/types/cabinet";

export const cabinetData: CabinetData = {
  Unilumin: {
    // UDA II series (all are 640×480 mm footprint)
    "UDA II 1.2": {
      widthMM: 640,
      heightMM: 480,
      pixelPitch: 1.2,
      powerTypical: 2157,
      powerMax: 2522,
      weightKG: 7.8,
    },
    "UDA II 1.5": {
      widthMM: 640,
      heightMM: 480,
      pixelPitch: 1.5,
      powerTypical: 2116,
      powerMax: 2386,
      weightKG: 7.8,
    },
    "UDA II 1.8": {
      widthMM: 640,
      heightMM: 480,
      pixelPitch: 1.8,
      powerTypical: 2140,
      powerMax: 2420,
      weightKG: 7.8,
    },
    "UDA II 2.0": {
      widthMM: 640,
      heightMM: 480,
      pixelPitch: 2.0,
      powerTypical: 2123,
      powerMax: 2408,
      weightKG: 7.8,
    },
    "UDA II 2.5": {
      widthMM: 640,
      heightMM: 480,
      pixelPitch: 2.5,
      powerTypical: 2107,
      powerMax: 2356,
      weightKG: 7.8,
    },

    // Uslim II series (500×500 mm footprint)
    "Uslim II 1.5": {
      widthMM: 500,
      heightMM: 500,
      pixelPitch: 1.5,
      powerTypical: 2160,
      powerMax: 2480,
      weightKG: 5.6,
    },
    "Uslim II 1.8": {
      widthMM: 500,
      heightMM: 500,
      pixelPitch: 1.8,
      powerTypical: 2140,
      powerMax: 2420,
      weightKG: 5.6,
    },
    // add more pitches here…
  },

  Absen: {
    // KL-Series indoor (640×480 mm footprint)
    "KL Series P2.0": {
      widthMM: 640,
      heightMM: 480,
      pixelPitch: 2.0,
      powerTypical: 480,
      powerMax: 160 * 3,
      weightKG: 7.8,
    }, // example: 480Wₘ₋² max, 160Wₘ₋² avg
    "KL Series P2.5": {
      widthMM: 640,
      heightMM: 480,
      pixelPitch: 2.5,
      powerTypical: 360,
      powerMax: 120 * 3,
      weightKG: 7.8,
    },
    "KL Series P3.9": {
      widthMM: 640,
      heightMM: 480,
      pixelPitch: 3.9,
      powerTypical: 345,
      powerMax: 115 * 3,
      weightKG: 7.8,
    },

    // Outdoor A-Series (1280×960 mm footprint)
    "A Series 4.0": {
      widthMM: 1280,
      heightMM: 960,
      pixelPitch: 4.0,
      powerTypical: 400,
      powerMax: 1200,
      weightKG: 31.0,
    },
    // …etc
  },
};

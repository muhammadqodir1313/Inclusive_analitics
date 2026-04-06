import colors from "@/constants/colors";

export interface IAEIWeights {
  w1: number;
  w2: number;
  w3: number;
  w4: number;
  w5: number;
}

export interface IAEIResult {
  value: number;
  level: "Past" | "O'rta" | "Yuqori";
  color: string;
  summary: string;
}

export const DEFAULT_WEIGHTS: IAEIWeights = {
  w1: 0.25,
  w2: 0.2,
  w3: 0.2,
  w4: 0.2,
  w5: 0.15,
};

export function calculateIAEI(
  A: number,
  P: number,
  S: number,
  C: number,
  I: number,
  weights: IAEIWeights = DEFAULT_WEIGHTS
): IAEIResult {
  const value =
    weights.w1 * A +
    weights.w2 * P +
    weights.w3 * S +
    weights.w4 * C +
    weights.w5 * I;

  const rounded = Math.round(value * 1000) / 1000;

  let level: "Past" | "O'rta" | "Yuqori";
  let color: string;
  let summary: string;

  if (value < 0.4) {
    level = "Past";
    color = colors.light.levelLow;
    summary =
      "O'quvchi bir nechta rivojlanish sohalarida qo'shimcha qo'llab-quvvatlash va maqsadli aralashuvlarni talab qiladi. Umumiy ishtirok va o'quv natijalarini yaxshilash zarur.";
  } else if (value < 0.7) {
    level = "O'rta";
    color = colors.light.levelMedium;
    summary =
      "O'quvchi inklyuziv faoliyatlarda maqbul darajada rivojlanmoqda. Yuqori ishtirok darajasiga erishish uchun aniq sohalar belgilangan va maqsadli yaxshilash talab etiladi.";
  } else {
    level = "Yuqori";
    color = colors.light.levelHigh;
    summary =
      "O'quvchi barcha rivojlanish sohalarida inklyuziv faoliyatga kuchli ishtirok ko'rsatmoqda. Ijtimoiy, akademik va muloqot rivojlanishi ajoyib natijalar bermoqda.";
  }

  return { value: rounded, level, color, summary };
}

export function formatIAEI(value: number): string {
  return (value * 100).toFixed(1) + "%";
}

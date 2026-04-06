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
  level: "Low" | "Medium" | "High";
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

  let level: "Low" | "Medium" | "High";
  let color: string;
  let summary: string;

  if (value < 0.4) {
    level = "Low";
    color = colors.light.levelLow;
    summary =
      "The student requires additional support and targeted interventions across multiple developmental areas to improve overall engagement and learning outcomes.";
  } else if (value < 0.7) {
    level = "Medium";
    color = colors.light.levelMedium;
    summary =
      "The student is progressing adequately in inclusive activities, with specific areas identified for targeted improvement to reach higher engagement levels.";
  } else {
    level = "High";
    color = colors.light.levelHigh;
    summary =
      "The student demonstrates strong inclusive activity engagement across all developmental areas, showing excellent social, academic, and communicative development.";
  }

  return { value: rounded, level, color, summary };
}

export function formatIAEI(value: number): string {
  return (value * 100).toFixed(1) + "%";
}

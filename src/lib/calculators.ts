import { clamp } from "@/lib/utils";
import type { Clinic } from "@/lib/data";

export type GraftInput = {
  gender: "Male" | "Female";
  age: number;
  durationYears: number;
  familyHistory: boolean;
  hairline: number;
  temple: number;
  frontal: number;
  midScalp: number;
  crown: number;
  diffuse: boolean;
  donorQuality: "Low" | "Medium" | "High";
  hairThickness: "Fine" | "Medium" | "Thick";
  desiredDensity: "Conservative" | "Balanced" | "High";
  previousHt: boolean;
};

export type GraftResult = {
  stage: string;
  min: number;
  practical: number;
  high: number;
  confidence: "Low" | "Medium" | "High";
  sessionSuggestion: string;
  donorWarning: string;
  split: {
    label: string;
    low: number;
    high: number;
  }[];
  nextQuestions: string[];
};

const zoneWeights = {
  hairline: 520,
  temple: 460,
  frontal: 620,
  midScalp: 520,
  crown: 580,
};

export function estimateGrafts(input: GraftInput): GraftResult {
  const densityFactor = input.desiredDensity === "High" ? 1.18 : input.desiredDensity === "Balanced" ? 1 : 0.82;
  const hairFactor = input.hairThickness === "Fine" ? 1.12 : input.hairThickness === "Thick" ? 0.92 : 1;
  const donorFactor = input.donorQuality === "Low" ? 0.85 : input.donorQuality === "High" ? 1.08 : 1;
  const ageRisk = input.age < 28 && input.familyHistory ? 0.9 : 1;
  const previousFactor = input.previousHt ? 0.88 : 1;

  const base =
    input.hairline * zoneWeights.hairline +
    input.temple * zoneWeights.temple +
    input.frontal * zoneWeights.frontal +
    input.midScalp * zoneWeights.midScalp +
    input.crown * zoneWeights.crown;

  const diffuseBuffer = input.diffuse ? 420 : 0;
  const calculated = (base + diffuseBuffer) * densityFactor * hairFactor * donorFactor * ageRisk * previousFactor;
  const practical = Math.round(clamp(calculated, 650, 7600) / 50) * 50;
  const min = Math.max(0, Math.round((practical * 0.78) / 50) * 50);
  const high = Math.round((practical * 1.22) / 50) * 50;

  const totalSeverity = input.hairline + input.temple + input.frontal + input.midScalp + input.crown + (input.diffuse ? 1 : 0);
  const stage =
    input.gender === "Female"
      ? totalSeverity > 12
        ? "Likely Ludwig 2-3 / diffuse pattern"
        : totalSeverity > 7
          ? "Likely Ludwig 1-2 pattern"
          : "Likely early female pattern thinning"
      : totalSeverity > 16
        ? "Likely Norwood 5-6 pattern"
        : totalSeverity > 11
          ? "Likely Norwood 4-5 pattern"
          : totalSeverity > 7
            ? "Likely Norwood 3V-4 pattern"
            : "Likely Norwood 2-3 pattern";

  const confidence = input.diffuse || input.donorQuality === "Low" || input.age < 26 ? "Low" : totalSeverity > 7 ? "Medium" : "Medium";
  const sessionSuggestion = practical > 4500 ? "Consider staged planning or two sessions, subject to donor quality." : "May be feasible as one session if donor and medical review are suitable.";
  const donorWarning =
    input.donorQuality === "Low"
      ? "Donor reserve appears constrained in this educational model. Avoid aggressive hairline lowering until a surgeon confirms density and safe donor zone."
      : "Keep donor reserve for future loss, especially crown and diffuse thinning patterns.";

  const split = [
    ["Hairline / temples", input.hairline + input.temple, 0.38],
    ["Frontal third", input.frontal, 0.26],
    ["Mid-scalp", input.midScalp, 0.18],
    ["Crown", input.crown, 0.18],
  ].map(([label, severity, share]) => {
    const zoneShare = Math.max(Number(share) * practical, Number(severity) * 160);
    return {
      label: String(label),
      low: Math.round((zoneShare * 0.82) / 50) * 50,
      high: Math.round((zoneShare * 1.18) / 50) * 50,
    };
  });

  return {
    stage,
    min,
    practical,
    high,
    confidence,
    sessionSuggestion,
    donorWarning,
    split,
    nextQuestions: [
      "Who performs extraction, slit-making, and implantation?",
      "What is the safe donor estimate after miniaturization check?",
      "How many grafts are allocated by area?",
      "What happens if the crown needs a second sitting?",
      "Which medicines are prescribed and for how long?",
    ],
  };
}

export function scoreClinic(clinic: Clinic, city: string, budget: number, procedure: string) {
  const cityScore = clinic.city === city ? 24 : clinic.country === "India" ? 10 : 4;
  const budgetScore = clinic.packageLow <= budget ? 22 : clinic.packageLow <= budget * 1.3 ? 10 : 2;
  const procedureScore = clinic.procedures.includes(procedure) ? 20 : 6;
  const verifiedScore = clinic.verificationStatus === "Admin verified" ? 16 : clinic.verificationStatus === "Google Places synced" ? 12 : 4;
  const followUpScore = clinic.followUp.toLowerCase().includes("needs") ? 4 : 10;
  const priceClarity = clinic.dataConfidence === "High" ? 8 : clinic.dataConfidence === "Medium" ? 5 : 2;

  return clamp(cityScore + budgetScore + procedureScore + verifiedScore + followUpScore + priceClarity, 0, 100);
}

export function estimateCost(grafts: number, lowPerGraft: number, highPerGraft: number, addOns: number, travel: number) {
  const low = grafts * lowPerGraft + addOns + travel;
  const practical = grafts * Math.round((lowPerGraft + highPerGraft) / 2) + addOns + travel;
  const high = grafts * highPerGraft + addOns + travel;
  return { low, practical, high };
}

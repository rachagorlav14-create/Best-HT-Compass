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

export type LossSpeed = "Slow / stable" | "Still progressing" | "Sudden shedding";
export type MedicationStatus = "Not tried" | "Doctor-prescribed, under 6 months" | "Stable 6+ months" | "Stopped / side effects";
export type ExpectationStyle = "Natural conservative" | "Maximum density" | "Crown first" | "Repair previous HT";

export type HairReadinessInput = Pick<GraftInput, "age" | "durationYears" | "familyHistory" | "diffuse" | "donorQuality" | "previousHt"> & {
  lossSpeed: LossSpeed;
  patchyLoss: boolean;
  scalpSymptoms: boolean;
  medicalTrigger: boolean;
  medicationStatus: MedicationStatus;
  expectationStyle: ExpectationStyle;
  clinicPressure: boolean;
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

export type HairReadinessResult = {
  status: "Dermatologist first" | "Stabilize before HT" | "Surgeon consultation ready" | "Clinic comparison ready";
  score: number;
  summary: string;
  priorityChecks: string[];
  medicalSteps: string[];
  clinicQuestions: string[];
  redFlags: string[];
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

export function analyzeHairReadiness(input: HairReadinessInput): HairReadinessResult {
  const redFlags: string[] = [];
  const priorityChecks = [
    "Take repeatable photos: front, both temples, top, crown, and donor area.",
    "Ask for scalp exam with dermoscopy/trichoscopy and donor miniaturization review.",
  ];
  const medicalSteps = [
    "Discuss diagnosis and medical stabilization with a dermatologist before final HT planning.",
    "Do not start, stop, or change medicines without a prescribing doctor.",
  ];
  const clinicQuestions = [
    "Who performs extraction, slit-making, and implantation?",
    "What is the safe donor estimate after checking miniaturization?",
    "Can I see area-wise graft allocation before paying?",
  ];

  let score = 82;

  if (input.lossSpeed === "Sudden shedding") {
    redFlags.push("Sudden shedding can be non-pattern hair loss and should be diagnosed before HT planning.");
    priorityChecks.push("Review recent illness, fever, surgery, stress, weight loss, new medicines, and nutrition history.");
    score -= 28;
  }

  if (input.patchyLoss) {
    redFlags.push("Patchy loss is not a routine transplant-shopping signal; it needs diagnosis first.");
    priorityChecks.push("Rule out alopecia areata, scarring alopecia, fungal infection, or inflammatory scalp disease.");
    score -= 26;
  }

  if (input.scalpSymptoms) {
    redFlags.push("Pain, burning, scaling, pus, heavy itch, or spreading redness should be medically evaluated.");
    priorityChecks.push("Treat active scalp inflammation or infection before considering surgery.");
    score -= 20;
  }

  if (input.medicalTrigger) {
    priorityChecks.push("Ask whether thyroid, iron/ferritin, vitamin D, B12, hormonal, autoimmune, or medication triggers need testing.");
    score -= 12;
  }

  if (input.age < 25 && input.familyHistory) {
    redFlags.push("Young age plus family history can mean future loss is not yet visible.");
    medicalSteps.push("Avoid aggressive low hairline design until future-loss risk is discussed.");
    score -= 16;
  }

  if (input.durationYears < 1 || input.lossSpeed === "Still progressing") {
    medicalSteps.push("Track stability for several months before committing to a permanent hairline plan.");
    score -= 14;
  }

  if (input.diffuse) {
    priorityChecks.push("Check diffuse thinning carefully; transplanting into unstable miniaturized hair can disappoint.");
    score -= 12;
  }

  if (input.medicationStatus === "Not tried") {
    medicalSteps.push("Ask whether medical therapy is appropriate before surgery, especially for ongoing patterned loss.");
    score -= 10;
  } else if (input.medicationStatus === "Doctor-prescribed, under 6 months") {
    medicalSteps.push("A short medication trial may be too early to judge stabilization or response.");
    score -= 8;
  } else if (input.medicationStatus === "Stopped / side effects") {
    medicalSteps.push("Document side effects and ask a doctor about alternatives before using surgery as the only plan.");
    score -= 10;
  }

  if (input.donorQuality === "Low") {
    redFlags.push("Low donor quality can make high-density or large-area coverage unrealistic.");
    clinicQuestions.push("What donor density, miniaturization percentage, and lifetime graft reserve did you measure?");
    score -= 16;
  }

  if (input.previousHt) {
    clinicQuestions.push("How many grafts were used previously, where were they placed, and how much donor remains?");
    score -= 8;
  }

  if (input.expectationStyle === "Maximum density") {
    redFlags.push("Maximum-density promises are a clinic-selection warning sign; donor supply is finite.");
    clinicQuestions.push("What density is realistic with my hair caliber, scalp contrast, and donor reserve?");
    score -= 12;
  }

  if (input.expectationStyle === "Crown first") {
    medicalSteps.push("Crown planning usually needs extra caution because it can consume grafts needed for future frontal loss.");
    clinicQuestions.push("If crown work is done first, what reserve remains for future hairline or mid-scalp loss?");
    score -= 6;
  }

  if (input.clinicPressure) {
    redFlags.push("Discount pressure, same-day booking pressure, or vague surgeon involvement should slow the decision down.");
    clinicQuestions.push("Can I have the surgeon's written plan, consent form, and complication policy before paying?");
    score -= 14;
  }

  const boundedScore = clamp(score, 5, 96);
  const status =
    redFlags.some((flag) => flag.includes("Sudden") || flag.includes("Patchy") || flag.includes("Pain"))
      ? "Dermatologist first"
      : boundedScore < 55
        ? "Stabilize before HT"
        : boundedScore < 76
          ? "Surgeon consultation ready"
          : "Clinic comparison ready";

  const summary =
    status === "Dermatologist first"
      ? "Do not start by shopping clinics. First confirm the cause of hair loss and treat active scalp or medical triggers."
      : status === "Stabilize before HT"
        ? "You may still be a future HT candidate, but the current inputs suggest stability, donor reserve, or expectations need work first."
        : status === "Surgeon consultation ready"
          ? "A consultation makes sense, but the plan should be conservative and backed by donor measurements and diagnosis."
          : "The inputs look more suitable for comparing clinics, provided a qualified doctor confirms diagnosis and donor safety.";

  return {
    status,
    score: boundedScore,
    summary,
    priorityChecks: Array.from(new Set(priorityChecks)).slice(0, 6),
    medicalSteps: Array.from(new Set(medicalSteps)).slice(0, 6),
    clinicQuestions: Array.from(new Set(clinicQuestions)).slice(0, 7),
    redFlags: Array.from(new Set(redFlags)).slice(0, 6),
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

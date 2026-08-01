// Rule-based hair-stage and graft estimate logic. Educational only.

export type CalcInputs = {
  hairlineRecession: number; // 0..4
  templeLoss: number;        // 0..4
  midScalpThinning: number;  // 0..4
  crownSize: number;         // 0..4  (0=none, 4=large bald spot)
  diffuseThinning: number;   // 0..3  (esp. for women)
  donorQuality: "poor" | "average" | "good" | "excellent";
  hairCaliber: "fine" | "medium" | "coarse";
  scalpContrast: "low" | "medium" | "high";
  targetDensityPct: number;  // 30..100  (% of native density to attempt)
  ageGroup: "<25" | "25-34" | "35-44" | "45-54" | "55+";
  sex: "male" | "female" | "other";
};

export type CalcResult = {
  stage: string;            // e.g. "Norwood 3V–4"
  graftLow: number;
  graftHigh: number;
  sessions: string;         // e.g. "1 session likely"
  donorCaution: string;
  confidence: "low" | "medium" | "high";
  notes: string[];
};

export type LossSpeed = "slow_stable" | "still_progressing" | "sudden_shedding";
export type MedicationReadiness = "not_tried" | "under_6_months" | "stable_6_months" | "stopped_side_effects";
export type ExpectationGoal = "natural_conservative" | "maximum_density" | "crown_first" | "repair_previous_ht";

export type ReadinessInputs = {
  ageGroup: CalcInputs["ageGroup"];
  donorQuality: CalcInputs["donorQuality"];
  diffuseThinning: number;
  lossSpeed: LossSpeed;
  medicationReadiness: MedicationReadiness;
  expectationGoal: ExpectationGoal;
  patchyLoss: boolean;
  scalpSymptoms: boolean;
  medicalTrigger: boolean;
  previousHt: boolean;
  clinicPressure: boolean;
};

export type ReadinessResult = {
  status: "doctor_first" | "stabilize_first" | "consult_ready" | "compare_ready";
  score: number;
  title: string;
  summary: string;
  diagnosticChecks: string[];
  stabilizationSteps: string[];
  clinicQuestions: string[];
  redFlags: string[];
};

// Approximate graft contribution per area at full coverage at average density.
const AREA_BASE: Record<string, number> = {
  hairline: 600,
  temples: 500,
  frontal: 1200,
  midScalp: 1500,
  crown: 2000,
};

const DONOR_FACTOR = { poor: 0.6, average: 0.85, good: 1.0, excellent: 1.1 };
const CALIBER_FACTOR = { fine: 1.15, medium: 1.0, coarse: 0.85 }; // fine hair needs more grafts
const CONTRAST_FACTOR = { low: 0.95, medium: 1.0, high: 1.05 };

export function classifyStage(i: CalcInputs): string {
  if (i.sex === "female") {
    if (i.diffuseThinning >= 3) return "Ludwig III (advanced diffuse thinning)";
    if (i.diffuseThinning === 2) return "Ludwig II (moderate diffuse thinning)";
    if (i.diffuseThinning === 1) return "Ludwig I (early diffuse thinning)";
    return "Likely no significant pattern thinning";
  }
  // Male Norwood approximation
  const front = Math.max(i.hairlineRecession, i.templeLoss);
  const crown = i.crownSize;
  const mid = i.midScalpThinning;
  if (front <= 1 && crown === 0 && mid <= 1) return "Norwood 1–2 (mild)";
  if (front === 2 && crown <= 1) return "Norwood 2–3";
  if (front >= 3 && crown === 0) return "Norwood 3 (frontal)";
  if (front >= 2 && crown >= 1 && crown <= 2) return "Norwood 3V–4";
  if (front >= 3 && crown >= 2 && mid >= 1) return "Norwood 4–5";
  if (front >= 3 && crown >= 3) return "Norwood 5–6";
  if (front >= 4 && crown >= 3 && mid >= 3) return "Norwood 6–7 (advanced)";
  return "Norwood 3–4 (estimated)";
}

export function estimate(i: CalcInputs): CalcResult {
  const notes: string[] = [];
  const stage = classifyStage(i);

  // Area-weighted base grafts
  let base = 0;
  base += (i.hairlineRecession / 4) * AREA_BASE.hairline;
  base += (i.templeLoss / 4) * AREA_BASE.temples;
  base += ((i.hairlineRecession + i.templeLoss) / 8) * AREA_BASE.frontal * 0.5;
  base += (i.midScalpThinning / 4) * AREA_BASE.midScalp;
  base += (i.crownSize / 4) * AREA_BASE.crown;
  if (i.sex === "female") {
    base += (i.diffuseThinning / 3) * 1800;
  }

  const density = Math.max(0.3, Math.min(1, i.targetDensityPct / 100));
  const caliber = CALIBER_FACTOR[i.hairCaliber];
  const contrast = CONTRAST_FACTOR[i.scalpContrast];
  const donor = DONOR_FACTOR[i.donorQuality];

  const adjusted = base * density * caliber * contrast;

  // Donor caps the high end
  const donorCap = donor * 6500; // approx safe lifetime donor
  const high = Math.min(adjusted * 1.25, donorCap);
  const low = Math.max(300, adjusted * 0.85);

  const graftLow = Math.round(low / 100) * 100;
  const graftHigh = Math.round(high / 100) * 100;

  let sessions = "1 session typically sufficient";
  if (graftHigh > 3500) sessions = "1 large session or 2 sittings";
  if (graftHigh > 5000) sessions = "Likely 2 sittings spaced 8–12 months apart";
  if (graftHigh > 6500) sessions = "May require 2–3 sittings; donor management critical";

  let donorCaution = "Donor area appears sufficient based on inputs.";
  if (i.donorQuality === "poor") donorCaution = "Limited donor — realistic coverage will be reduced; surgeon evaluation essential.";
  else if (i.donorQuality === "average" && graftHigh > 4000) donorCaution = "Donor may be tight for desired coverage — surgeon must measure density in person.";

  // Confidence heuristic
  let confidence: CalcResult["confidence"] = "medium";
  if (i.ageGroup === "<25") { confidence = "low"; notes.push("Young age — pattern may still progress; long-term planning is critical."); }
  if (i.donorQuality === "poor") confidence = "low";
  if (i.sex === "female" && i.diffuseThinning >= 2) {
    confidence = "low";
    notes.push("Female diffuse thinning often responds better to medical therapy than transplantation; consult a dermatologist first.");
  }
  if (i.crownSize >= 3 && i.donorQuality !== "excellent") {
    notes.push("Large crown coverage consumes many grafts — prioritize frontal restoration first.");
  }
  if (i.hairCaliber === "fine" && i.scalpContrast === "low") {
    notes.push("Fine hair with low scalp contrast — visual density will appear lower per graft.");
  }
  if (i.targetDensityPct > 80) notes.push("Goals above 80% native density are rarely achievable in a single session.");

  return { stage, graftLow, graftHigh, sessions, donorCaution, confidence, notes };
}

export function analyzeReadiness(i: ReadinessInputs): ReadinessResult {
  const diagnosticChecks = [
    "Repeatable photos: front, both temples, top, crown, and donor area.",
    "Scalp exam with dermoscopy/trichoscopy and donor miniaturization review.",
  ];
  const stabilizationSteps = [
    "Confirm the hair-loss diagnosis before choosing a surgical plan.",
    "Do not start, stop, or change prescription medicines without a qualified doctor.",
  ];
  const clinicQuestions = [
    "Who performs extraction, slit-making, and implantation?",
    "What donor density, miniaturization percentage, and lifetime graft reserve did you measure?",
    "Can I see the written area-wise graft split before paying?",
  ];
  const redFlags: string[] = [];

  let score = 84;

  if (i.lossSpeed === "sudden_shedding") {
    redFlags.push("Sudden shedding can be non-pattern hair loss; diagnose before HT planning.");
    diagnosticChecks.push("Review recent illness, fever, surgery, stress, weight loss, new medicines, and nutrition history.");
    score -= 28;
  }

  if (i.patchyLoss) {
    redFlags.push("Patchy or circular loss is not routine HT shopping; it needs diagnosis first.");
    diagnosticChecks.push("Rule out alopecia areata, scarring alopecia, fungal infection, or inflammatory scalp disease.");
    score -= 26;
  }

  if (i.scalpSymptoms) {
    redFlags.push("Pain, burning, scaling, pus, heavy itch, or spreading redness should be medically evaluated.");
    diagnosticChecks.push("Treat active scalp inflammation or infection before considering surgery.");
    score -= 22;
  }

  if (i.medicalTrigger) {
    diagnosticChecks.push("Ask whether thyroid, iron/ferritin, vitamin D, B12, hormonal, autoimmune, or medication triggers need testing.");
    score -= 12;
  }

  if (i.ageGroup === "<25") {
    redFlags.push("Under 25 means future loss may not be visible yet; avoid aggressive low hairlines.");
    stabilizationSteps.push("Track stability and family-history risk before committing to permanent hairline design.");
    score -= 16;
  }

  if (i.lossSpeed === "still_progressing") {
    stabilizationSteps.push("Track stability for several months before committing to a permanent surgical design.");
    score -= 14;
  }

  if (i.diffuseThinning >= 2) {
    diagnosticChecks.push("Diffuse thinning should be checked carefully; transplanting into unstable miniaturized hair can disappoint.");
    score -= 12;
  }

  if (i.medicationReadiness === "not_tried") {
    stabilizationSteps.push("Ask whether medical therapy is appropriate before surgery, especially for ongoing patterned loss.");
    score -= 10;
  } else if (i.medicationReadiness === "under_6_months") {
    stabilizationSteps.push("A short medication trial may be too early to judge stabilization or response.");
    score -= 8;
  } else if (i.medicationReadiness === "stopped_side_effects") {
    stabilizationSteps.push("Document side effects and ask a doctor about alternatives before relying on surgery alone.");
    score -= 10;
  }

  if (i.donorQuality === "poor") {
    redFlags.push("Poor donor quality can make high-density or large-area coverage unrealistic.");
    clinicQuestions.push("What coverage will you prioritize if my donor reserve is limited?");
    score -= 18;
  } else if (i.donorQuality === "average") {
    clinicQuestions.push("How much donor reserve remains after this first procedure?");
    score -= 6;
  }

  if (i.previousHt) {
    clinicQuestions.push("How many grafts were used previously, where were they placed, and how much donor remains?");
    score -= 8;
  }

  if (i.expectationGoal === "maximum_density") {
    redFlags.push("Maximum-density promises are a clinic-selection warning sign; donor supply is finite.");
    clinicQuestions.push("What density is realistic with my hair caliber, scalp contrast, and donor reserve?");
    score -= 12;
  }

  if (i.expectationGoal === "crown_first") {
    stabilizationSteps.push("Crown-first plans need caution because the crown can consume grafts needed for future frontal loss.");
    clinicQuestions.push("If crown work is done first, what reserve remains for future hairline or mid-scalp loss?");
    score -= 6;
  }

  if (i.clinicPressure) {
    redFlags.push("Discount pressure, same-day booking pressure, or vague surgeon involvement should slow the decision down.");
    clinicQuestions.push("Can I review the surgeon's written plan, consent form, and complication policy before paying?");
    score -= 14;
  }

  const boundedScore = Math.max(5, Math.min(96, score));
  const doctorFirst = i.lossSpeed === "sudden_shedding" || i.patchyLoss || i.scalpSymptoms;
  const status: ReadinessResult["status"] = doctorFirst
    ? "doctor_first"
    : boundedScore < 55
      ? "stabilize_first"
      : boundedScore < 76
        ? "consult_ready"
        : "compare_ready";

  const title = {
    doctor_first: "Dermatologist first",
    stabilize_first: "Stabilize before HT",
    consult_ready: "Surgeon consultation ready",
    compare_ready: "Clinic comparison ready",
  }[status];

  const summary = {
    doctor_first: "Do not start by shopping clinics. First confirm the cause of hair loss and treat active scalp or medical triggers.",
    stabilize_first: "You may still be a future HT candidate, but stability, donor reserve, or expectations need work first.",
    consult_ready: "A consultation makes sense, but the plan should be conservative and backed by donor measurements and diagnosis.",
    compare_ready: "You can compare clinics, provided a qualified doctor confirms diagnosis, donor safety, and long-term design.",
  }[status];

  return {
    status,
    score: boundedScore,
    title,
    summary,
    diagnosticChecks: Array.from(new Set(diagnosticChecks)).slice(0, 6),
    stabilizationSteps: Array.from(new Set(stabilizationSteps)).slice(0, 6),
    clinicQuestions: Array.from(new Set(clinicQuestions)).slice(0, 7),
    redFlags: Array.from(new Set(redFlags)).slice(0, 6),
  };
}

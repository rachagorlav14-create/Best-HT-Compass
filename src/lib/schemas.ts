import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().min(2, "Enter your name"),
  age: z.coerce.number().min(18, "Must be 18+").max(80, "Check age"),
  gender: z.enum(["Male", "Female", "Other"]),
  country: z.string().min(2, "Select a country"),
  city: z.string().min(2, "Enter a city"),
  concern: z.string().min(2, "Select a concern"),
  budget: z.string().min(2, "Enter budget range"),
  timeline: z.string().min(2, "Select a timeline"),
});

export const assessmentSchema = z.object({
  gender: z.enum(["Male", "Female"]),
  age: z.coerce.number().min(18).max(80),
  durationYears: z.coerce.number().min(0).max(40),
  familyHistory: z.boolean(),
  diffuse: z.boolean(),
  hairline: z.coerce.number().min(0).max(4),
  temple: z.coerce.number().min(0).max(4),
  frontal: z.coerce.number().min(0).max(4),
  midScalp: z.coerce.number().min(0).max(4),
  crown: z.coerce.number().min(0).max(4),
  donorQuality: z.enum(["Low", "Medium", "High"]),
  hairThickness: z.enum(["Fine", "Medium", "Thick"]),
  desiredDensity: z.enum(["Conservative", "Balanced", "High"]),
  previousHt: z.boolean(),
  lossSpeed: z.enum(["Slow / stable", "Still progressing", "Sudden shedding"]),
  patchyLoss: z.boolean(),
  scalpSymptoms: z.boolean(),
  medicalTrigger: z.boolean(),
  medicationStatus: z.enum(["Not tried", "Doctor-prescribed, under 6 months", "Stable 6+ months", "Stopped / side effects"]),
  expectationStyle: z.enum(["Natural conservative", "Maximum density", "Crown first", "Repair previous HT"]),
  clinicPressure: z.boolean(),
});

export const medicationSchema = z.object({
  name: z.string().min(2, "Medicine name is required"),
  dose: z.string().min(1, "Dose is required"),
  frequency: z.string().min(2, "Frequency is required"),
  startDate: z.string().min(1, "Start date is required"),
  doctorInstruction: z.string().min(2, "Add doctor instruction"),
});

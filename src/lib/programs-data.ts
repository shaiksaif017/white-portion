// The five White Portion wellness programs, with the prices the owner approved (Dec 2026).
// Temporary static source: Phase 2 moves programs and prices into the database so the
// owner can edit them in admin (online and in-clinic priced separately). Until then both
// modes use the approved price. Never add discounts or "save X%" claims here.

export type ConsultMode = "online" | "clinic";
export type Months = 1 | 3 | 6;

export interface Program {
  slug: string;
  number: string;
  name: string;
  tagline: string;
  inclusions: string[];
  /** price in rupees per mode and duration */
  prices: Record<ConsultMode, Record<Months, number>>;
  /** shown on the card as a small label */
  focus: string;
}

const same = (p: Record<Months, number>): Record<ConsultMode, Record<Months, number>> => ({
  online: { ...p },
  clinic: { ...p },
});

export const PROGRAMS: Program[] = [
  {
    slug: "wellness-starter",
    number: "01",
    name: "Wellness Starter",
    focus: "Start here",
    tagline: "Understand your current health and begin improving your lifestyle.",
    inclusions: [
      "Initial consultation",
      "BMI assessment",
      "Body composition assessment where available",
      "Basic nutrition assessment",
      "Personalised starter diet plan",
      "Lifestyle guidance",
      "Follow-up consultation",
    ],
    prices: same({ 1: 1499, 3: 3999, 6: 6999 }),
  },
  {
    slug: "weight-management",
    number: "02",
    name: "Weight Management",
    focus: "Lose or gain, sustainably",
    tagline: "Healthy, sustainable weight loss or weight gain.",
    inclusions: [
      "Detailed body assessment",
      "Personalised calorie-based diet",
      "Customised workout plan",
      "Weekly progress monitoring",
      "Nutritionist guidance",
      "Monthly reassessment",
    ],
    prices: same({ 1: 2499, 3: 6499, 6: 11999 }),
  },
  {
    slug: "womens-wellness",
    number: "03",
    name: "Women's Wellness",
    focus: "PCOS · Thyroid · Cycle health",
    tagline: "Specialised nutrition and lifestyle support for women.",
    inclusions: [
      "Female dietitian consultation",
      "PCOS/PCOD nutrition support",
      "Thyroid and metabolic health nutrition support",
      "Menstrual health and lifestyle guidance",
      "Personalised nutrition plan",
      "Regular progress tracking",
    ],
    prices: same({ 1: 2999, 3: 7999, 6: 14999 }),
  },
  {
    slug: "body-transformation",
    number: "04",
    name: "Body Transformation",
    focus: "Muscle · Fat loss · Recomp",
    tagline: "Muscle development, fat loss and body recomposition.",
    inclusions: [
      "Body composition assessment",
      "Customised diet and macronutrient calculations",
      "Personalised workout plan",
      "Muscle-building or fat-loss strategy",
      "Supplementation guidance where appropriate",
      "Progress and performance tracking",
    ],
    prices: same({ 1: 3499, 3: 8999, 6: 16999 }),
  },
  {
    slug: "clinical-wellness",
    number: "05",
    name: "Clinical Wellness",
    focus: "Diabetes · BP · Thyroid",
    tagline: "Structured nutrition and lifestyle support for health conditions.",
    inclusions: [
      "Detailed health history assessment",
      "Diabetes nutrition support",
      "Hypertension nutrition support",
      "Thyroid and insulin-resistance nutrition support",
      "Medication and food interaction review",
      "Personalised nutrition planning",
      "Follow-up consultations",
      "Clinician coordination where required",
    ],
    prices: same({ 1: 3999, 3: 10999, 6: 19999 }),
  },
];

export const MODE_FEATURES: Record<ConsultMode, { label: string; points: string[] }> = {
  online: {
    label: "Online",
    points: [
      "Online consultation",
      "Digital health assessment",
      "Personalised digital diet plan",
      "Remote progress monitoring",
      "WhatsApp support during working hours",
      "Online follow-up sessions",
    ],
  },
  clinic: {
    label: "In-Clinic",
    points: [
      "Physical consultation",
      "BMI and body composition assessment where available",
      "Personalised nutrition planning",
      "In-person follow-ups",
      "Physical progress tracking",
      "Clinic-based support",
    ],
  },
};

export const DURATIONS: Months[] = [1, 3, 6];

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
export const formatINR = (rupees: number) => inr.format(rupees);

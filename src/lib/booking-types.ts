import { z } from "zod";

export type BookingStatus = "Pending" | "Confirmed" | "Cancelled" | "Completed";
export type AppointmentType = "Online Consultation" | "In-Person Consultation";

// No control characters (blocks header injection in emails) and sensible lengths.
const safeText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    // eslint-disable-next-line no-control-regex -- rejecting control characters is the point
    .refine((v) => !/[\u0000-\u001f\u007f]/.test(v), "Contains invalid characters");
const safeMultiline = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .refine(
      // eslint-disable-next-line no-control-regex -- rejecting control characters is the point
      (v) => !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v),
      "Contains invalid characters",
    );
const optionalText = (max: number) => safeText(max).optional();

export const BookingSchema = z.object({
  fullName: safeText(120).pipe(z.string().min(2, "Full name must be at least 2 characters")),
  phone: safeText(30).pipe(
    z.string().regex(/^[+0-9 ()-]{6,30}$/, "Valid phone number is required"),
  ),
  whatsappNumber: safeText(30)
    .pipe(z.string().regex(/^[+0-9 ()-]{0,30}$/, "Valid WhatsApp number is required"))
    .optional(),
  email: safeText(254).pipe(z.string().email("Please provide a valid email address")),
  age: optionalText(10),
  gender: optionalText(30),
  service: safeText(120).pipe(z.string().min(1, "Please select a service")),
  fitnessGoal: safeText(80).pipe(z.string().min(1, "Please select your primary fitness goal")),
  currentWeight: optionalText(30),
  height: optionalText(30),
  trainingExperience: safeMultiline(500).optional(),
  dietaryPreferences: safeMultiline(500).optional(),
  additionalInformation: safeMultiline(2000).optional(),
  appointmentType: z.enum(["Online Consultation", "In-Person Consultation"]),
  appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Valid date required (YYYY-MM-DD)"),
  appointmentTime: z.string().regex(/^\d{2}:\d{2}$/, "Valid time required (HH:MM)"),
  timezone: z.string().max(60).optional(),
  privacyConsent: z.boolean().refine((val) => val === true, {
    message: "You must agree to the privacy consent to proceed",
  }),
});

export type BookingInput = z.input<typeof BookingSchema>;

export interface AppointmentRecord {
  id: string;
  booking_reference: string;
  full_name: string;
  phone: string;
  whatsapp_number?: string | undefined;
  email: string;
  age?: string | undefined;
  gender?: string | undefined;
  service: string;
  fitness_goal: string;
  current_weight?: string | undefined;
  height?: string | undefined;
  training_experience?: string | undefined;
  dietary_preferences?: string | undefined;
  additional_information?: string | undefined;
  appointment_type: AppointmentType;
  appointment_date: string;
  appointment_time: string;
  timezone: string;
  booking_status: BookingStatus;
  created_at: string;
  notes?: string | undefined;
}

export interface BookingSettings {
  workingDays: number[]; // 0 = Sun, 1 = Mon, ..., 6 = Sat
  startHour: string; // "09:00"
  endHour: string; // "19:00"
  slotDurationMinutes: number; // 30
  bufferTimeMinutes: number; // 15
  businessTimezone: string; // display label, e.g. "Asia/Kolkata (IST)"
  businessLocation: string;
  adminNotificationEmail: string;
  blockedDates: string[]; // ["2026-12-25"]
  blockedSlots: { date: string; time: string }[];
}

const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM");
const ymd = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

export const BookingSettingsSchema = z
  .object({
    workingDays: z.array(z.number().int().min(0).max(6)).max(7),
    startHour: hhmm,
    endHour: hhmm,
    slotDurationMinutes: z.number().int().min(10).max(240),
    bufferTimeMinutes: z.number().int().min(0).max(120),
    businessTimezone: safeText(60),
    businessLocation: safeText(300),
    adminNotificationEmail: safeText(254).pipe(z.string().email("Enter a valid admin email")),
    blockedDates: z.array(ymd).max(500),
    blockedSlots: z.array(z.object({ date: ymd, time: hhmm })).max(2000),
  })
  .refine((s) => s.startHour < s.endHour, { message: "Start time must be before end time" });

// What the public booking page is allowed to see (no admin email, no blocked-slot list).
export type PublicBookingSettings = Omit<
  BookingSettings,
  "adminNotificationEmail" | "blockedSlots"
>;

export function toPublicSettings(s: BookingSettings): PublicBookingSettings {
  const { adminNotificationEmail: _a, blockedSlots: _b, ...rest } = s;
  return rest;
}

export const defaultBookingSettings: BookingSettings = {
  workingDays: [1, 2, 3, 4, 5, 6], // Monday to Saturday
  startHour: "09:30",
  endHour: "18:30",
  slotDurationMinutes: 30,
  bufferTimeMinutes: 15,
  businessTimezone: "Asia/Kolkata (IST)",
  businessLocation: "White Portion Wellness, 13-3-45, Mustaidpura, Puranapul, Hyderabad, Telangana",
  adminNotificationEmail: "concierge@whiteportionwellness.com",
  blockedDates: [],
  blockedSlots: [],
};

export const SERVICES_LIST = [
  {
    id: "wellness-starter",
    title: "Wellness Starter",
    tagline: "Start here",
    description: "Understand your current health and begin improving your lifestyle.",
  },
  {
    id: "weight-management",
    title: "Weight Management",
    tagline: "Lose or gain, sustainably",
    description: "Healthy, sustainable weight loss or weight gain.",
  },
  {
    id: "womens-wellness",
    title: "Women's Wellness",
    tagline: "PCOS · Thyroid · Cycle health",
    description: "Specialised nutrition and lifestyle support for women.",
  },
  {
    id: "body-transformation",
    title: "Body Transformation",
    tagline: "Muscle · Fat loss · Recomp",
    description: "Muscle development, fat loss and body recomposition.",
  },
  {
    id: "clinical-wellness",
    title: "Clinical Wellness",
    tagline: "Diabetes · BP · Thyroid",
    description: "Structured nutrition and lifestyle support for health conditions.",
  },
  {
    id: "not-sure",
    title: "Not Sure Yet",
    tagline: "Help me choose",
    description: "Tell us your goal and we will suggest the right program at your consultation.",
  },
] as const;

export const FITNESS_GOALS = [
  "Weight Loss",
  "Weight Gain",
  "Muscle Building & Body Recomposition",
  "PCOS/PCOD Support",
  "Diabetes, BP or Thyroid Support",
  "General Health & Nutrition",
  "Other",
] as const;

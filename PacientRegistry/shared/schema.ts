import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const patients = pgTable("patients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  protocolNumber: text("protocol_number").notNull().unique(),
  icd10Code: text("icd10_code").notNull(),
  birthYear: integer("birth_year").notNull(),
  admissionDate: text("admission_date").notNull(),
  dischargeDate: text("discharge_date"),
  gender: text("gender").notNull(),
  insuranceCode: text("insurance_code").notNull(),
  status: text("status").notNull().default("in_treatment"),
});

export const insertPatientSchema = createInsertSchema(patients).omit({
  id: true,
}).extend({
  protocolNumber: z.string().min(1, "Numri i protokollit është i detyrueshëm"),
  icd10Code: z.string().min(1, "Kodi ICD-10 është i detyrueshëm"),
  birthYear: z.coerce.number().min(1900).max(new Date().getFullYear(), "Viti i lindjes është i pavlefshëm"),
  admissionDate: z.string().min(1, "Data e pranimit është e detyrueshme"),
  dischargeDate: z.string().optional(),
  gender: z.enum(["male", "female"], { required_error: "Gjinia është e detyrueshme" }),
  insuranceCode: z.string().min(1, "Kodi i sigurimit është i detyrueshëm"),
  status: z.enum(["in_treatment", "discharged", "deceased", "transferred"]).default("in_treatment"),
});

export type InsertPatient = z.infer<typeof insertPatientSchema>;
export type Patient = typeof patients.$inferSelect;

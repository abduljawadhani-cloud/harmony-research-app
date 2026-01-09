import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Doctors table - stores doctor profile information
 */
export const doctors = mysqlTable("doctors", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(), // Link to users table
  name: varchar("name", { length: 255 }).notNull(),
  specialty: varchar("specialty", { length: 255 }).notNull(),
  city: varchar("city", { length: 255 }).notNull(),
  licenseNumber: varchar("licenseNumber", { length: 100 }), // Medical license/registration number (optional)
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("approved").notNull(), // Approval status - auto-approved by default
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Doctor = typeof doctors.$inferSelect;
export type InsertDoctor = typeof doctors.$inferInsert;

/**
 * Cases table - stores patient case information
 */
export const cases = mysqlTable("cases", {
  id: int("id").autoincrement().primaryKey(),
  doctorId: int("doctorId").notNull(), // Link to doctors table
  patientName: varchar("patientName", { length: 255 }).notNull(),
  patientPhone: varchar("patientPhone", { length: 50 }).notNull(),
  patientAge: int("patientAge"), // Patient age
  patientGender: mysqlEnum("patientGender", ["male", "female"]), // Patient gender
  qrCode: varchar("qrCode", { length: 255 }).notNull(), // Unique QR code from tracking card
  notes: text("notes"), // Optional notes about the case
  homocysteineLevel: int("homocysteineLevel"), // Homocysteine level in µmol/L
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Case = typeof cases.$inferSelect;
export type InsertCase = typeof cases.$inferInsert;

/**
 * Case images table - stores image URLs for tracking cards and lab results
 */
export const caseImages = mysqlTable("caseImages", {
  id: int("id").autoincrement().primaryKey(),
  caseId: int("caseId").notNull(), // Link to cases table
  imageType: mysqlEnum("imageType", ["tracking_card", "lab_results"]).notNull(),
  imageUrl: text("imageUrl").notNull(), // S3 URL
  fileKey: varchar("fileKey", { length: 500 }).notNull(), // S3 file key
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CaseImage = typeof caseImages.$inferSelect;
export type InsertCaseImage = typeof caseImages.$inferInsert;

/**
 * Approved doctors table - pre-approved doctors who can register instantly
 */
export const approvedDoctors = mysqlTable("approvedDoctors", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  specialty: varchar("specialty", { length: 255 }).notNull(),
  licenseNumber: varchar("licenseNumber", { length: 100 }).notNull().unique(), // Unique license number
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ApprovedDoctor = typeof approvedDoctors.$inferSelect;
export type InsertApprovedDoctor = typeof approvedDoctors.$inferInsert;

/**
 * Research papers table - stores medical research papers and PDFs for the library
 */
export const researchPapers = mysqlTable("researchPapers", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description").notNull(),
  specialty: varchar("specialty", { length: 255 }).notNull(), // Medical specialty category
  pdfUrl: text("pdfUrl").notNull(), // S3 URL for the PDF file
  fileKey: varchar("fileKey", { length: 500 }).notNull(), // S3 file key for reference
  uploadedBy: int("uploadedBy").notNull(), // Admin user ID who uploaded
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ResearchPaper = typeof researchPapers.$inferSelect;
export type InsertResearchPaper = typeof researchPapers.$inferInsert;

/**
 * Success stories table - tracks patient improvement after treatment (3-6 months follow-up)
 */
export const successStories = mysqlTable("successStories", {
  id: int("id").autoincrement().primaryKey(),
  caseId: int("caseId").notNull(), // Link to original case
  doctorId: int("doctorId").notNull(), // Doctor who submitted the follow-up
  followUpMonths: int("followUpMonths").notNull(), // 3 or 6 months
  improvementStatus: mysqlEnum("improvementStatus", ["significant", "moderate", "minimal", "none"]).notNull(),
  homocysteineAfter: varchar("homocysteineAfter", { length: 100 }), // New homocysteine level
  symptomsImprovement: text("symptomsImprovement").notNull(), // Description of symptom changes
  treatmentAdjustments: text("treatmentAdjustments"), // Any changes to treatment plan
  notes: text("notes"), // Additional observations
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SuccessStory = typeof successStories.$inferSelect;
export type InsertSuccessStory = typeof successStories.$inferInsert;

/**
 * Educational videos table - stores YouTube video links for doctor education
 */
export const educationalVideos = mysqlTable("educationalVideos", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description").notNull(),
  youtubeUrl: text("youtubeUrl").notNull(), // Full YouTube URL
  category: mysqlEnum("category", ["basics", "diagnosis", "treatment", "research"]).notNull(),
  uploadedBy: int("uploadedBy").notNull(), // Admin user ID who added the video
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EducationalVideo = typeof educationalVideos.$inferSelect;
export type InsertEducationalVideo = typeof educationalVideos.$inferInsert;

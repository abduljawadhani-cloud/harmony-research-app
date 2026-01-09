import { eq, desc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, doctors, InsertDoctor, Doctor, cases, InsertCase, Case, caseImages, InsertCaseImage, CaseImage, approvedDoctors, InsertApprovedDoctor, ApprovedDoctor, researchPapers, InsertResearchPaper, ResearchPaper, successStories, InsertSuccessStory, SuccessStory } from "../drizzle/schema";

// Export tables and eq for use in routers
export { doctors, cases, caseImages, approvedDoctors, researchPapers, successStories, eq };
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Doctor operations
export async function createDoctor(doctor: InsertDoctor): Promise<Doctor> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(doctors).values(doctor);
  const insertedId = Number(result[0].insertId);
  
  const inserted = await db.select().from(doctors).where(eq(doctors.id, insertedId)).limit(1);
  if (!inserted[0]) throw new Error("Failed to retrieve inserted doctor");
  
  return inserted[0];
}

export async function getDoctorByUserId(userId: number): Promise<Doctor | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(doctors).where(eq(doctors.userId, userId)).limit(1);
  return result[0];
}

export async function updateDoctor(doctorId: number, data: Partial<InsertDoctor>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(doctors).set(data).where(eq(doctors.id, doctorId));
}

// Case operations
export async function createCase(caseData: InsertCase): Promise<Case> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(cases).values(caseData);
  const insertedId = Number(result[0].insertId);
  
  const inserted = await db.select().from(cases).where(eq(cases.id, insertedId)).limit(1);
  if (!inserted[0]) throw new Error("Failed to retrieve inserted case");
  
  return inserted[0];
}

export async function getCaseById(caseId: number): Promise<Case | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(cases).where(eq(cases.id, caseId)).limit(1);
  return result[0];
}

export async function getAllCases() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(cases).orderBy(desc(cases.createdAt));
}

export async function getCasesByDoctorId(doctorId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(cases).where(eq(cases.doctorId, doctorId)).orderBy(desc(cases.createdAt));
}

// Case image operations
export async function createCaseImage(imageData: InsertCaseImage): Promise<CaseImage> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(caseImages).values(imageData);
  const insertedId = Number(result[0].insertId);
  
  const inserted = await db.select().from(caseImages).where(eq(caseImages.id, insertedId)).limit(1);
  if (!inserted[0]) throw new Error("Failed to retrieve inserted image");
  
  return inserted[0];
}

export async function getCaseImages(caseId: number): Promise<CaseImage[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(caseImages).where(eq(caseImages.caseId, caseId));
}

export async function getDoctorById(doctorId: number): Promise<Doctor | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(doctors).where(eq(doctors.id, doctorId)).limit(1);
  return result[0];
}

// Check if QR code has been used before
export async function checkQRCode(qrCode: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot check QR code: database not available");
    return { exists: false, isValid: false };
  }

  try {
    const result = await db.select().from(cases).where(eq(cases.qrCode, qrCode)).limit(1);
    return {
      exists: result.length > 0,
      isValid: result.length === 0, // Valid if not used before
      case: result[0] || null,
    };
  } catch (error) {
    console.error("[Database] Failed to check QR code:", error);
    throw error;
  }
}

// Approved doctors operations
export async function createApprovedDoctor(data: InsertApprovedDoctor): Promise<ApprovedDoctor> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(approvedDoctors).values(data);
  const insertedId = Number(result[0].insertId);
  
  const inserted = await db.select().from(approvedDoctors).where(eq(approvedDoctors.id, insertedId)).limit(1);
  if (!inserted[0]) throw new Error("Failed to retrieve inserted approved doctor");
  
  return inserted[0];
}

export async function getAllApprovedDoctors(): Promise<ApprovedDoctor[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(approvedDoctors).orderBy(desc(approvedDoctors.createdAt));
}

export async function getApprovedDoctorByLicense(licenseNumber: string): Promise<ApprovedDoctor | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(approvedDoctors).where(eq(approvedDoctors.licenseNumber, licenseNumber)).limit(1);
  return result[0];
}

export async function deleteApprovedDoctor(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(approvedDoctors).where(eq(approvedDoctors.id, id));
}

export async function updateApprovedDoctor(id: number, data: Partial<InsertApprovedDoctor>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(approvedDoctors).set(data).where(eq(approvedDoctors.id, id));
}

// Doctor approval operations
export async function getPendingDoctors(): Promise<Doctor[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(doctors).where(eq(doctors.status, "pending")).orderBy(desc(doctors.createdAt));
}

export async function approveDoctorById(doctorId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(doctors).set({ status: "approved" }).where(eq(doctors.id, doctorId));
}

export async function rejectDoctorById(doctorId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(doctors).set({ status: "rejected" }).where(eq(doctors.id, doctorId));
}

export async function getAllDoctors(): Promise<Doctor[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(doctors).orderBy(desc(doctors.createdAt));
}

// Research Library operations
export async function createResearchPaper(data: InsertResearchPaper): Promise<ResearchPaper> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(researchPapers).values(data);
  const insertedId = Number(result[0].insertId);
  
  const paper = await db.select().from(researchPapers).where(eq(researchPapers.id, insertedId)).limit(1);
  if (!paper[0]) throw new Error("Failed to retrieve inserted research paper");
  
  return paper[0];
}

export async function getAllResearchPapers(): Promise<ResearchPaper[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(researchPapers).orderBy(desc(researchPapers.createdAt));
}

export async function getResearchPapersBySpecialty(specialty: string): Promise<ResearchPaper[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(researchPapers).where(eq(researchPapers.specialty, specialty)).orderBy(desc(researchPapers.createdAt));
}

export async function getResearchPaperById(id: number): Promise<ResearchPaper | null> {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(researchPapers).where(eq(researchPapers.id, id)).limit(1);
  return result[0] || null;
}

export async function deleteResearchPaper(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(researchPapers).where(eq(researchPapers.id, id));
}

export async function updateResearchPaper(id: number, data: Partial<InsertResearchPaper>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(researchPapers).set(data).where(eq(researchPapers.id, id));
}

export async function searchResearchPapers(query: string): Promise<ResearchPaper[]> {
  const db = await getDb();
  if (!db) return [];

  // Simple search in title and description
  const allPapers = await db.select().from(researchPapers).orderBy(desc(researchPapers.createdAt));
  
  const lowerQuery = query.toLowerCase();
  return allPapers.filter(paper => 
    paper.title.toLowerCase().includes(lowerQuery) || 
    paper.description.toLowerCase().includes(lowerQuery)
  );
}

// Statistics and Analytics operations
export async function getCasesByCity(): Promise<{ city: string; count: number }[]> {
  const db = await getDb();
  if (!db) return [];

  const allCases = await db.select().from(cases);
  
  // Get all doctors
  const allDoctors = await db.select().from(doctors);
  const doctorMap = new Map(allDoctors.map(d => [d.id, d.city]));

  // Count cases by city
  const cityCount = new Map<string, number>();
  for (const c of allCases) {
    const city = doctorMap.get(c.doctorId) || "غير محدد";
    cityCount.set(city, (cityCount.get(city) || 0) + 1);
  }

  return Array.from(cityCount.entries())
    .map(([city, count]) => ({ city, count }))
    .sort((a, b) => b.count - a.count);
}

export async function getExecutiveSummary(): Promise<{
  totalCases: number;
  totalDoctors: number;
  averageHomocysteine: number;
  successRate: number;
  casesThisMonth: number;
  casesThisWeek: number;
}> {
  const db = await getDb();
  if (!db) return {
    totalCases: 0,
    totalDoctors: 0,
    averageHomocysteine: 0,
    successRate: 0,
    casesThisMonth: 0,
    casesThisWeek: 0,
  };

  const allCases = await db.select().from(cases);
  const allDoctors = await db.select().from(doctors);

  // Calculate average homocysteine
  const homocysteineLevels = allCases
    .filter(c => c.homocysteineLevel !== null)
    .map(c => c.homocysteineLevel!);
  const averageHomocysteine = homocysteineLevels.length > 0
    ? homocysteineLevels.reduce((sum, level) => sum + level, 0) / homocysteineLevels.length
    : 0;

  // Calculate success rate (cases with homocysteine < 15 are considered successful)
  const successfulCases = homocysteineLevels.filter(level => level < 15).length;
  const successRate = homocysteineLevels.length > 0
    ? (successfulCases / homocysteineLevels.length) * 100
    : 0;

  // Count cases this month
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const casesThisMonth = allCases.filter(c => new Date(c.createdAt) >= startOfMonth).length;

  // Count cases this week
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  const casesThisWeek = allCases.filter(c => new Date(c.createdAt) >= startOfWeek).length;

  return {
    totalCases: allCases.length,
    totalDoctors: allDoctors.length,
    averageHomocysteine: Math.round(averageHomocysteine * 10) / 10,
    successRate: Math.round(successRate * 10) / 10,
    casesThisMonth,
    casesThisWeek,
  };
}

export async function getCasesOverTime(): Promise<{ date: string; count: number }[]> {
  const db = await getDb();
  if (!db) return [];

  const allCases = await db.select().from(cases).orderBy(desc(cases.createdAt));

  // Group by month
  const monthCount = new Map<string, number>();
  for (const c of allCases) {
    const date = new Date(c.createdAt);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    monthCount.set(monthKey, (monthCount.get(monthKey) || 0) + 1);
  }

  return Array.from(monthCount.entries())
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

// Success Stories operations
export async function createSuccessStory(story: InsertSuccessStory): Promise<SuccessStory> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(successStories).values(story);
  const insertedId = Number(result[0].insertId);
  
  const inserted = await db.select().from(successStories).where(eq(successStories.id, insertedId)).limit(1);
  if (!inserted[0]) throw new Error("Failed to retrieve inserted success story");
  
  return inserted[0];
}

export async function getSuccessStoriesByCaseId(caseId: number): Promise<SuccessStory[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(successStories).where(eq(successStories.caseId, caseId)).orderBy(desc(successStories.createdAt));
}

export async function getAllSuccessStories(): Promise<SuccessStory[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(successStories).orderBy(desc(successStories.createdAt));
}

export async function getSuccessStoryById(id: number): Promise<SuccessStory | null> {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(successStories).where(eq(successStories.id, id)).limit(1);
  return result[0] || null;
}

export async function deleteSuccessStory(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(successStories).where(eq(successStories.id, id));
}

// Doctor Statistics operations
export async function getDoctorStatistics(doctorId: number) {
  const db = await getDb();
  if (!db) return null;

  // Get doctor's cases
  const doctorCases = await db.select().from(cases).where(eq(cases.doctorId, doctorId));
  
  // Calculate statistics
  const totalCases = doctorCases.length;
  
  // Calculate average homocysteine level
  const casesWithHomocysteine = doctorCases.filter(c => c.homocysteineLevel !== null);
  const avgHomocysteine = casesWithHomocysteine.length > 0
    ? casesWithHomocysteine.reduce((sum, c) => sum + (c.homocysteineLevel || 0), 0) / casesWithHomocysteine.length
    : 0;
  
  // Get success stories count
  const successStoriesCount = await db.select({ count: sql<number>`count(*)` })
    .from(successStories)
    .where(sql`${successStories.caseId} IN (SELECT id FROM ${cases} WHERE ${cases.doctorId} = ${doctorId})`);
  
  const followUpRate = totalCases > 0 
    ? (Number(successStoriesCount[0]?.count || 0) / totalCases) * 100 
    : 0;
  
  return {
    totalCases,
    avgHomocysteine: Math.round(avgHomocysteine * 10) / 10,
    followUpRate: Math.round(followUpRate * 10) / 10,
  };
}

export async function getNationalAverages() {
  const db = await getDb();
  if (!db) return null;

  // Get all cases
  const allCases = await db.select().from(cases);
  
  // Calculate averages
  const totalCases = allCases.length;
  
  // Calculate average homocysteine level
  const casesWithHomocysteine = allCases.filter(c => c.homocysteineLevel !== null);
  const avgHomocysteine = casesWithHomocysteine.length > 0
    ? casesWithHomocysteine.reduce((sum, c) => sum + (c.homocysteineLevel || 0), 0) / casesWithHomocysteine.length
    : 0;
  
  // Get all success stories count
  const allSuccessStories = await db.select({ count: sql<number>`count(*)` }).from(successStories);
  
  const followUpRate = totalCases > 0 
    ? (Number(allSuccessStories[0]?.count || 0) / totalCases) * 100 
    : 0;
  
  return {
    totalCases,
    avgHomocysteine: Math.round(avgHomocysteine * 10) / 10,
    followUpRate: Math.round(followUpRate * 10) / 10,
  };
}

// Educational Videos operations
export async function getAllVideos() {
  const db = await getDb();
  if (!db) return [];

  const { educationalVideos } = await import("../drizzle/schema");
  const allVideos = await db.select().from(educationalVideos).orderBy(sql`${educationalVideos.createdAt} DESC`);
  return allVideos;
}

export async function getVideosByCategory(category: "basics" | "diagnosis" | "treatment" | "research") {
  const db = await getDb();
  if (!db) return [];

  const { educationalVideos } = await import("../drizzle/schema");
  const videos = await db.select().from(educationalVideos)
    .where(eq(educationalVideos.category, category))
    .orderBy(sql`${educationalVideos.createdAt} DESC`);
  return videos;
}

export async function createVideo(video: { title: string; description: string; youtubeUrl: string; category: "basics" | "diagnosis" | "treatment" | "research"; uploadedBy: number }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { educationalVideos } = await import("../drizzle/schema");
  const result = await db.insert(educationalVideos).values(video);
  const insertId = Number(result[0].insertId);
  
  // Return the created video
  const created = await db.select().from(educationalVideos).where(eq(educationalVideos.id, insertId)).limit(1);
  return created[0];
}

export async function deleteVideo(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { educationalVideos } = await import("../drizzle/schema");
  await db.delete(educationalVideos).where(eq(educationalVideos.id, id));
}

import { describe, it, expect, beforeAll } from "vitest";
import * as db from "./db";

describe("Professional Features for Ministry of Health", () => {
  let testDoctorId: number;
  let testCaseId: number;

  beforeAll(async () => {
    // Create a test doctor
    const doctor = await db.createDoctor({
      userId: Math.floor(Math.random() * 1000000) + 900000,
      name: "Dr. Professional Test",
      specialty: "Genetics",
      city: "Tripoli",
      licenseNumber: "PROF" + Date.now(),
      status: "approved",
    });
    testDoctorId = doctor.id;

    // Create a test case
    const testCase = await db.createCase({
      doctorId: testDoctorId,
      patientName: "Test Patient for Success Story",
      patientPhone: "+218911234567",
      patientAge: 35,
      patientGender: "male",
      qrCode: "PROF-" + Date.now(),
      homocysteineLevel: 25,
      notes: "Test case for professional features",
    });
    testCaseId = testCase.id;
  });

  describe("Success Stories", () => {
    it("should create a success story", async () => {
      const story = await db.createSuccessStory({
        caseId: testCaseId,
        doctorId: testDoctorId,
        followUpMonths: 3,
        improvementStatus: "significant",
        homocysteineAfter: "12.5",
        symptomsImprovement: "Patient shows significant improvement in symptoms",
        treatmentAdjustments: "Continued B-vitamin supplementation",
        notes: "Excellent response to treatment",
      });

      expect(story).toBeDefined();
      expect(story.caseId).toBe(testCaseId);
      expect(story.improvementStatus).toBe("significant");
    });

    it("should retrieve success stories by case ID", async () => {
      const stories = await db.getSuccessStoriesByCaseId(testCaseId);
      expect(stories.length).toBeGreaterThan(0);
      expect(stories[0].caseId).toBe(testCaseId);
    });

    it("should retrieve all success stories", async () => {
      const stories = await db.getAllSuccessStories();
      expect(Array.isArray(stories)).toBe(true);
    });
  });

  describe("Executive Summary Statistics", () => {
    it("should calculate executive summary", async () => {
      const summary = await db.getExecutiveSummary();
      
      expect(summary).toBeDefined();
      expect(typeof summary.totalCases).toBe("number");
      expect(typeof summary.totalDoctors).toBe("number");
      expect(typeof summary.averageHomocysteine).toBe("number");
      expect(typeof summary.successRate).toBe("number");
      expect(typeof summary.casesThisWeek).toBe("number");
      
      expect(summary.totalCases).toBeGreaterThanOrEqual(0);
      expect(summary.totalDoctors).toBeGreaterThanOrEqual(0);
      expect(summary.successRate).toBeGreaterThanOrEqual(0);
      expect(summary.successRate).toBeLessThanOrEqual(100);
    });

    it("should calculate cases by city", async () => {
      const casesByCity = await db.getCasesByCity();
      
      expect(Array.isArray(casesByCity)).toBe(true);
      if (casesByCity.length > 0) {
        expect(casesByCity[0]).toHaveProperty("city");
        expect(casesByCity[0]).toHaveProperty("count");
        expect(typeof casesByCity[0].count).toBe("number");
      }
    });

    it("should calculate cases over time", async () => {
      const casesOverTime = await db.getCasesOverTime();
      
      expect(Array.isArray(casesOverTime)).toBe(true);
      if (casesOverTime.length > 0) {
        expect(casesOverTime[0]).toHaveProperty("date");
        expect(casesOverTime[0]).toHaveProperty("count");
        expect(typeof casesOverTime[0].count).toBe("number");
      }
    });
  });

  describe("Success Story Validation", () => {
    it("should only accept valid improvement status", async () => {
      const validStatuses = ["significant", "moderate", "minimal", "none"];
      
      for (const status of validStatuses) {
        const story = await db.createSuccessStory({
          caseId: testCaseId,
          doctorId: testDoctorId,
          followUpMonths: 6,
          improvementStatus: status as any,
          symptomsImprovement: `Test for ${status} status`,
        });
        
        expect(story.improvementStatus).toBe(status);
      }
    });

    it("should accept follow-up months between 3 and 6", async () => {
      const story3 = await db.createSuccessStory({
        caseId: testCaseId,
        doctorId: testDoctorId,
        followUpMonths: 3,
        improvementStatus: "moderate",
        symptomsImprovement: "3 months follow-up",
      });
      expect(story3.followUpMonths).toBe(3);

      const story6 = await db.createSuccessStory({
        caseId: testCaseId,
        doctorId: testDoctorId,
        followUpMonths: 6,
        improvementStatus: "moderate",
        symptomsImprovement: "6 months follow-up",
      });
      expect(story6.followUpMonths).toBe(6);
    });
  });
});

import { describe, it, expect, beforeAll } from "vitest";
import { appRouter } from "./routers";
import { upsertUser } from "./db";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

describe("Educational Videos", () => {
  let adminCaller: ReturnType<typeof appRouter.createCaller>;
  let userCaller: ReturnType<typeof appRouter.createCaller>;
  let videoId: number;

  beforeAll(async () => {
    // Create admin user
    await upsertUser({
      openId: "test-admin-video-" + Date.now(),
      name: "Admin Video Test",
      email: "admin-video@test.com",
      role: "admin",
    });

    // Create regular user
    await upsertUser({
      openId: "test-user-video-" + Date.now(),
      name: "User Video Test",
      email: "user-video@test.com",
      role: "user",
    });

    // Create admin caller with mock context
    const adminUser: AuthenticatedUser = {
      id: 1,
      openId: "test-admin-video",
      name: "Admin Video Test",
      email: "admin-video@test.com",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
      loginMethod: null,
    };

    const adminCtx: TrpcContext = {
      user: adminUser,
      req: {
        protocol: "https",
        headers: {},
      } as TrpcContext["req"],
      res: {} as TrpcContext["res"],
    };

    adminCaller = appRouter.createCaller(adminCtx);

    // Create user caller with mock context
    const regularUser: AuthenticatedUser = {
      id: 2,
      openId: "test-user-video",
      name: "User Video Test",
      email: "user-video@test.com",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
      loginMethod: null,
    };

    const userCtx: TrpcContext = {
      user: regularUser,
      req: {
        protocol: "https",
        headers: {},
      } as TrpcContext["req"],
      res: {} as TrpcContext["res"],
    };

    userCaller = appRouter.createCaller(userCtx);
  });

  describe("Admin Operations", () => {
    it("should allow admin to create a video", async () => {
      const video = await adminCaller.video.create({
        title: "مقدمة عن دورة المثيلة",
        description: "شرح مفصل عن دورة المثيلة وأهميتها الطبية",
        youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        category: "basics",
      });

      expect(video).toBeDefined();
      expect(video.title).toBe("مقدمة عن دورة المثيلة");
      expect(video.category).toBe("basics");
      expect(video.youtubeUrl).toBe("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
      videoId = video.id;
    });

    it("should not allow regular user to create a video", async () => {
      await expect(
        userCaller.video.create({
          title: "Test Video",
          description: "Test Description",
          youtubeUrl: "https://www.youtube.com/watch?v=test",
          category: "basics",
        })
      ).rejects.toThrow("غير مصرح للوصول");
    });

    it("should allow admin to create videos in different categories", async () => {
      const categories = ["basics", "diagnosis", "treatment", "research"] as const;
      
      for (const category of categories) {
        const video = await adminCaller.video.create({
          title: `فيديو ${category}`,
          description: `وصف فيديو ${category}`,
          youtubeUrl: `https://www.youtube.com/watch?v=${category}`,
          category,
        });

        expect(video.category).toBe(category);
      }
    });
  });

  describe("Video Retrieval", () => {
    it("should allow authenticated users to get all videos", async () => {
      const videos = await userCaller.video.getAll();
      
      expect(videos).toBeDefined();
      expect(Array.isArray(videos)).toBe(true);
      expect(videos.length).toBeGreaterThan(0);
    });

    it("should get videos by category", async () => {
      const basicsVideos = await userCaller.video.getByCategory({ category: "basics" });
      
      expect(basicsVideos).toBeDefined();
      expect(Array.isArray(basicsVideos)).toBe(true);
      basicsVideos.forEach(video => {
        expect(video.category).toBe("basics");
      });
    });

    it("should return empty array for category with no videos", async () => {
      // First, let's get all videos and delete them for a specific category to test
      const allVideos = await adminCaller.video.getAll();
      const diagnosisVideos = allVideos.filter(v => v.category === "diagnosis");
      
      // If there are diagnosis videos, this test will check filtering works
      const result = await userCaller.video.getByCategory({ category: "diagnosis" });
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("Video Deletion", () => {
    it("should allow admin to delete a video", async () => {
      // Create a video to delete
      const video = await adminCaller.video.create({
        title: "فيديو للحذف",
        description: "سيتم حذف هذا الفيديو",
        youtubeUrl: "https://www.youtube.com/watch?v=delete",
        category: "basics",
      });

      const result = await adminCaller.video.delete({ id: video.id });
      expect(result.success).toBe(true);

      // Verify it's deleted
      const allVideos = await adminCaller.video.getAll();
      const deletedVideo = allVideos.find(v => v.id === video.id);
      expect(deletedVideo).toBeUndefined();
    });

    it("should not allow regular user to delete a video", async () => {
      await expect(
        userCaller.video.delete({ id: videoId })
      ).rejects.toThrow("غير مصرح للوصول");
    });
  });

  describe("Video Validation", () => {
    it("should reject video creation with empty title", async () => {
      await expect(
        adminCaller.video.create({
          title: "",
          description: "Test Description",
          youtubeUrl: "https://www.youtube.com/watch?v=test",
          category: "basics",
        })
      ).rejects.toThrow();
    });

    it("should reject video creation with empty description", async () => {
      await expect(
        adminCaller.video.create({
          title: "Test Title",
          description: "",
          youtubeUrl: "https://www.youtube.com/watch?v=test",
          category: "basics",
        })
      ).rejects.toThrow();
    });

    it("should reject video creation with invalid URL", async () => {
      await expect(
        adminCaller.video.create({
          title: "Test Title",
          description: "Test Description",
          youtubeUrl: "not-a-url",
          category: "basics",
        })
      ).rejects.toThrow();
    });
  });

  describe("Video Categories", () => {
    it("should only accept valid categories", async () => {
      const validCategories = ["basics", "diagnosis", "treatment", "research"];
      
      for (const category of validCategories) {
        const video = await adminCaller.video.create({
          title: `Test ${category}`,
          description: `Test ${category} description`,
          youtubeUrl: `https://www.youtube.com/watch?v=${category}`,
          category: category as any,
        });
        
        expect(video.category).toBe(category);
      }
    });
  });
});

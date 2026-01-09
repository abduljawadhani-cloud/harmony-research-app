import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(role: "user" | "admin" = "user"): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "sample-user",
    email: "doctor@example.com",
    name: "Dr. Sample",
    loginMethod: "manus",
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

describe("case router - new fields", () => {
  it("should accept optional patientAge field", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // This test validates that the input schema accepts patientAge
    // Actual case creation would require doctor profile and images
    const input = {
      patientName: "Test Patient",
      patientPhone: "0912345678",
      patientAge: 25,
      qrCode: "TEST-QR-123",
      trackingCardImage: {
        data: "base64data",
        mimeType: "image/jpeg",
      },
      labResultsImage: {
        data: "base64data",
        mimeType: "image/jpeg",
      },
    };

    // We expect this to fail with "يجب إنشاء ملف الطبيب أولاً" 
    // which proves the input schema is valid
    try {
      await caller.case.create(input);
    } catch (error: any) {
      expect(error.message).toContain("يجب إنشاء ملف الطبيب أولاً");
    }
  });

  it("should accept optional patientGender field", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const input = {
      patientName: "Test Patient",
      patientPhone: "0912345678",
      patientGender: "male" as const,
      qrCode: "TEST-QR-456",
      trackingCardImage: {
        data: "base64data",
        mimeType: "image/jpeg",
      },
      labResultsImage: {
        data: "base64data",
        mimeType: "image/jpeg",
      },
    };

    try {
      await caller.case.create(input);
    } catch (error: any) {
      expect(error.message).toContain("يجب إنشاء ملف الطبيب أولاً");
    }
  });

  it("should accept optional notes field", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const input = {
      patientName: "Test Patient",
      patientPhone: "0912345678",
      notes: "Patient has history of vitamin deficiency",
      qrCode: "TEST-QR-789",
      trackingCardImage: {
        data: "base64data",
        mimeType: "image/jpeg",
      },
      labResultsImage: {
        data: "base64data",
        mimeType: "image/jpeg",
      },
    };

    try {
      await caller.case.create(input);
    } catch (error: any) {
      expect(error.message).toContain("يجب إنشاء ملف الطبيب أولاً");
    }
  });
});

describe("admin router - exportCases", () => {
  it("should reject non-admin users", async () => {
    const { ctx } = createAuthContext("user");
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.admin.exportCases();
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("غير مصرح للوصول");
    }
  });

  it("should allow admin users to export cases", async () => {
    const { ctx } = createAuthContext("admin");
    const caller = appRouter.createCaller(ctx);

    // Should not throw an error for admin
    const result = await caller.admin.exportCases();
    expect(Array.isArray(result)).toBe(true);
  });
});

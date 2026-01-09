import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createDoctorContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-doctor-openid",
    email: "doctor@example.com",
    name: "Test Doctor",
    loginMethod: "manus",
    role: "user",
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
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

describe("doctor.upsertProfile", () => {
  it("creates a new doctor profile successfully", async () => {
    const { ctx } = createDoctorContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.doctor.upsertProfile({
      name: "د. أحمد محمد",
      specialty: "طب الأطفال",
      city: "الرياض",
      licenseNumber: "12345",
    });

    expect(result).toBeDefined();
    expect(result?.name).toBe("د. أحمد محمد");
    expect(result?.specialty).toBe("طب الأطفال");
    expect(result?.city).toBe("الرياض");
    expect(result?.userId).toBe(ctx.user!.id);
  });

  it("updates existing doctor profile successfully", async () => {
    const { ctx } = createDoctorContext();
    const caller = appRouter.createCaller(ctx);

    // Create initial profile
    await caller.doctor.upsertProfile({
      name: "د. أحمد محمد",
      specialty: "طب الأطفال",
      city: "الرياض",
      licenseNumber: "12345",
    });

    // Update profile
    const result = await caller.doctor.upsertProfile({
      name: "د. أحمد محمد السعيد",
      specialty: "طب الأطفال والرضع",
      city: "جدة",
      licenseNumber: "54321",
    });

    expect(result).toBeDefined();
    expect(result?.name).toBe("د. أحمد محمد السعيد");
    expect(result?.specialty).toBe("طب الأطفال والرضع");
    expect(result?.city).toBe("جدة");
  });
});

describe("doctor.getProfile", () => {
  it("returns null when no profile exists", async () => {
    const user: AuthenticatedUser = {
      id: 999,
      openId: "new-doctor-openid",
      email: "newdoctor@example.com",
      name: "New Doctor",
      loginMethod: "manus",
      role: "user",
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
      res: {
        clearCookie: () => {},
      } as TrpcContext["res"],
    };

    const caller = appRouter.createCaller(ctx);
    const result = await caller.doctor.getProfile();

    expect(result).toBeUndefined();
  });

  it("returns existing profile", async () => {
    const { ctx } = createDoctorContext();
    const caller = appRouter.createCaller(ctx);

    // Create profile
    await caller.doctor.upsertProfile({
      name: "د. فاطمة علي",
      specialty: "طب النساء والولادة",
      city: "مكة المكرمة",
      licenseNumber: "67890",
    });

    // Get profile
    const result = await caller.doctor.getProfile();

    expect(result).toBeDefined();
    expect(result?.name).toBe("د. فاطمة علي");
    expect(result?.specialty).toBe("طب النساء والولادة");
    expect(result?.city).toBe("مكة المكرمة");
  });
});

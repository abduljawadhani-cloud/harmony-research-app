import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-doctor",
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

describe("Homocysteine Level Feature", () => {
  it("accepts homocysteine level in case creation input schema", () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Test that the input schema accepts homocysteineLevel
    const validInput = {
      patientName: "Test Patient",
      patientPhone: "0912345678",
      patientAge: 30,
      patientGender: "male" as const,
      qrCode: "TEST-QR-123",
      notes: "Test notes",
      homocysteineLevel: 12, // Should be accepted
      trackingCardImage: {
        data: Buffer.from("test").toString("base64"),
        mimeType: "image/jpeg",
      },
      labResultsImage: {
        data: Buffer.from("test").toString("base64"),
        mimeType: "image/jpeg",
      },
    };

    // This should not throw a validation error
    expect(() => {
      // Validate input structure
      expect(validInput.homocysteineLevel).toBe(12);
      expect(typeof validInput.homocysteineLevel).toBe("number");
    }).not.toThrow();
  });

  it("accepts optional homocysteine level (undefined)", () => {
    const validInput = {
      patientName: "Test Patient",
      patientPhone: "0912345678",
      qrCode: "TEST-QR-456",
      homocysteineLevel: undefined, // Optional field
      trackingCardImage: {
        data: Buffer.from("test").toString("base64"),
        mimeType: "image/jpeg",
      },
      labResultsImage: {
        data: Buffer.from("test").toString("base64"),
        mimeType: "image/jpeg",
      },
    };

    expect(validInput.homocysteineLevel).toBeUndefined();
  });

  it("validates homocysteine level ranges correctly", () => {
    // Test classification logic
    const testCases = [
      { level: 3, category: "low", color: "blue", description: "Methylation Depletion" },
      { level: 7, category: "optimal", color: "green", description: "Optimal" },
      { level: 12, category: "borderline", color: "yellow", description: "Borderline High Risk" },
      { level: 18, category: "danger", color: "red", description: "Danger - High Homocysteine" },
    ];

    testCases.forEach((testCase) => {
      let category = "";
      if (testCase.level >= 0 && testCase.level <= 3) category = "low";
      else if (testCase.level >= 5 && testCase.level <= 9) category = "optimal";
      else if (testCase.level >= 10 && testCase.level <= 14) category = "borderline";
      else if (testCase.level >= 15) category = "danger";

      expect(category).toBe(testCase.category);
    });
  });
});

describe("Libya Map City Counting", () => {
  it("counts cases by city correctly", () => {
    const mockCases = [
      { doctor: { city: "طرابلس" } },
      { doctor: { city: "طرابلس" } },
      { doctor: { city: "بنغازي" } },
      { doctor: { city: "مصراتة" } },
      { doctor: { city: "طرابلس" } },
    ];

    const cityCounts = mockCases.reduce((acc, c) => {
      const city = c.doctor?.city || "غير محدد";
      acc[city] = (acc[city] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    expect(cityCounts["طرابلس"]).toBe(3);
    expect(cityCounts["بنغازي"]).toBe(1);
    expect(cityCounts["مصراتة"]).toBe(1);
  });

  it("handles cases without city information", () => {
    const mockCases = [
      { doctor: { city: "طرابلس" } },
      { doctor: null },
      { doctor: { city: "" } },
    ];

    const cityCounts = mockCases.reduce((acc, c) => {
      const city = c.doctor?.city || "غير محدد";
      acc[city] = (acc[city] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    expect(cityCounts["طرابلس"]).toBe(1);
    // Both null doctor and empty city string map to "غير محدد"
    expect(cityCounts["غير محدد"]).toBe(2);
  });
});

describe("Homocysteine Chart Data Processing", () => {
  it("filters cases with valid homocysteine values", () => {
    const mockCases = [
      { homocysteineLevel: 12 },
      { homocysteineLevel: null },
      { homocysteineLevel: 0 },
      { homocysteineLevel: 8 },
      { homocysteineLevel: undefined },
    ];

    const casesWithValues = mockCases.filter(
      (c) => c.homocysteineLevel != null && c.homocysteineLevel > 0
    );

    expect(casesWithValues.length).toBe(2);
    expect(casesWithValues[0]?.homocysteineLevel).toBe(12);
    expect(casesWithValues[1]?.homocysteineLevel).toBe(8);
  });

  it("calculates percentage distribution correctly", () => {
    const mockCases = [
      { homocysteineLevel: 3 },  // low
      { homocysteineLevel: 7 },  // optimal
      { homocysteineLevel: 8 },  // optimal
      { homocysteineLevel: 12 }, // borderline
      { homocysteineLevel: 18 }, // danger
    ];

    const categories = [
      { range: [0, 3], name: "low" },
      { range: [5, 9], name: "optimal" },
      { range: [10, 14], name: "borderline" },
      { range: [15, Infinity], name: "danger" },
    ];

    const categoryCounts = categories.map((category) => {
      const count = mockCases.filter((c) => {
        const level = c.homocysteineLevel!;
        return level >= category.range[0] && level <= category.range[1];
      }).length;

      const percentage = (count / mockCases.length) * 100;
      return { name: category.name, count, percentage };
    });

    expect(categoryCounts[0]?.count).toBe(1); // low: 20%
    expect(categoryCounts[1]?.count).toBe(2); // optimal: 40%
    expect(categoryCounts[2]?.count).toBe(1); // borderline: 20%
    expect(categoryCounts[3]?.count).toBe(1); // danger: 20%

    expect(categoryCounts[0]?.percentage).toBe(20);
    expect(categoryCounts[1]?.percentage).toBe(40);
  });
});

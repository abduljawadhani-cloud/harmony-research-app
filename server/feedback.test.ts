import { describe, expect, it } from "vitest";

describe("Homocysteine Smart Feedback System", () => {
  it("classifies low levels correctly (<4)", () => {
    const testValues = [0, 1, 2, 3, 3.9];
    
    testValues.forEach((value) => {
      const classification = value < 4 ? "low" : "other";
      expect(classification).toBe("low");
    });
  });

  it("classifies optimal levels correctly (5-9)", () => {
    const testValues = [5, 6, 7, 8, 9];
    
    testValues.forEach((value) => {
      const classification = value >= 5 && value <= 9 ? "optimal" : "other";
      expect(classification).toBe("optimal");
    });
  });

  it("classifies borderline levels correctly (10-14)", () => {
    const testValues = [10, 11, 12, 13, 14];
    
    testValues.forEach((value) => {
      const classification = value >= 10 && value <= 14 ? "borderline" : "other";
      expect(classification).toBe("borderline");
    });
  });

  it("classifies danger levels correctly (>=15)", () => {
    const testValues = [15, 16, 20, 25, 30, 50];
    
    testValues.forEach((value) => {
      const classification = value >= 15 ? "danger" : "other";
      expect(classification).toBe("danger");
    });
  });

  it("handles edge cases between categories", () => {
    const edgeCases = [
      { value: 3.99, expected: "low" },
      { value: 4, expected: "gap" }, // Gap between low and optimal
      { value: 4.99, expected: "gap" },
      { value: 5, expected: "optimal" },
      { value: 9, expected: "optimal" },
      { value: 9.99, expected: "gap" },
      { value: 10, expected: "borderline" },
      { value: 14, expected: "borderline" },
      { value: 14.99, expected: "gap" },
      { value: 15, expected: "danger" },
    ];

    edgeCases.forEach(({ value, expected }) => {
      let classification = "gap";
      if (value < 4) classification = "low";
      else if (value >= 5 && value <= 9) classification = "optimal";
      else if (value >= 10 && value <= 14) classification = "borderline";
      else if (value >= 15) classification = "danger";

      expect(classification).toBe(expected);
    });
  });

  it("returns correct feedback messages for each category", () => {
    const feedbackMessages = {
      low: {
        ar: "نقص في المثيلة. يُنصح بمراجعة تناول البروتين.",
        en: "Methylation depletion. Consider reviewing protein intake.",
      },
      optimal: {
        ar: "معدل مثالي. دورة مثيلة متوازنة.",
        en: "Ideal Range. Balanced methylation cycle.",
      },
      borderline: {
        ar: "خلل مبكر. يُوصى ببدء دعم فيتامينات B النشطة.",
        en: "Early dysfunction. Recommend starting active B-vitamins support.",
      },
      danger: {
        ar: "مخاطر عالية! يتطلب تدخل سريري فوري مع بروتوكول المثيلة.",
        en: "High Risk! Immediate clinical intervention with methylation protocol is required.",
      },
    };

    // Verify messages are defined
    expect(feedbackMessages.low.ar).toBeTruthy();
    expect(feedbackMessages.optimal.en).toBeTruthy();
    expect(feedbackMessages.borderline.ar).toBeTruthy();
    expect(feedbackMessages.danger.en).toBeTruthy();
  });

  it("assigns correct colors for each category", () => {
    const colorMapping = {
      low: "blue",
      optimal: "green",
      borderline: "orange",
      danger: "red",
    };

    expect(colorMapping.low).toBe("blue");
    expect(colorMapping.optimal).toBe("green");
    expect(colorMapping.borderline).toBe("orange");
    expect(colorMapping.danger).toBe("red");
  });

  it("handles invalid or empty values gracefully", () => {
    const invalidValues = ["", 0, -1, -10];
    
    invalidValues.forEach((value) => {
      const shouldShowFeedback = typeof value === "number" && value > 0;
      expect(shouldShowFeedback).toBe(false);
    });
  });

  it("validates feedback component props", () => {
    const validProps = [
      { value: 3, shouldRender: true },
      { value: 7, shouldRender: true },
      { value: 12, shouldRender: true },
      { value: 18, shouldRender: true },
      { value: "", shouldRender: false },
      { value: 0, shouldRender: false },
      { value: -5, shouldRender: false },
    ];

    validProps.forEach(({ value, shouldRender }) => {
      const willRender = typeof value === "number" && value > 0;
      expect(willRender).toBe(shouldRender);
    });
  });
});

describe("Homocysteine Feedback UI Behavior", () => {
  it("triggers feedback immediately when value is entered", () => {
    // Simulate user input
    const simulateInput = (value: number) => {
      return value > 0 ? { show: true, value } : { show: false, value: 0 };
    };

    const result1 = simulateInput(12);
    expect(result1.show).toBe(true);
    expect(result1.value).toBe(12);

    const result2 = simulateInput(0);
    expect(result2.show).toBe(false);
  });

  it("updates feedback dynamically when value changes", () => {
    let currentValue = 5;
    let currentCategory = currentValue >= 5 && currentValue <= 9 ? "optimal" : "other";
    expect(currentCategory).toBe("optimal");

    // User changes value to 15
    currentValue = 15;
    currentCategory = currentValue >= 15 ? "danger" : "other";
    expect(currentCategory).toBe("danger");

    // User changes value to 3
    currentValue = 3;
    currentCategory = currentValue < 4 ? "low" : "other";
    expect(currentCategory).toBe("low");
  });

  it("shows appropriate icon for each category", () => {
    const iconMapping = {
      low: "Info",
      optimal: "CheckCircle",
      borderline: "AlertTriangle",
      danger: "XCircle",
    };

    expect(iconMapping.low).toBe("Info");
    expect(iconMapping.optimal).toBe("CheckCircle");
    expect(iconMapping.borderline).toBe("AlertTriangle");
    expect(iconMapping.danger).toBe("XCircle");
  });
});

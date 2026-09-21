import { calculateWaterTarget } from "@/features/calculator/calculateWaterTarget";

describe("calculateWaterTarget", () => {
  it("calculates base target correctly for male with moderate activity", () => {
    // weight 70 * 30 = 2100 + male (300) + moderate (400) = 2800 ml
    const target = calculateWaterTarget(70, "moderate", "male");
    expect(target).toBe(2800);
  });

  it("calculates target correctly for female with sedentary activity", () => {
    // weight 50 * 30 = 1500 + female (0) + sedentary (0) = 1500 ml
    const target = calculateWaterTarget(50, "sedentary", "female");
    expect(target).toBe(1500);
  });

  it("clamps to TARGET_MIN (1000 ml) if calculated value is below", () => {
    // weight 20 * 30 = 600 + female (0) + sedentary (0) = 600 -> clamped to 1000
    const target = calculateWaterTarget(20, "sedentary", "female");
    expect(target).toBe(1000);
  });

  it("clamps to TARGET_MAX (5000 ml) if calculated value is above", () => {
    // weight 200 * 30 = 6000 + male (300) + veryActive (800) = 7100 -> clamped to 5000
    const target = calculateWaterTarget(200, "veryActive", "male");
    expect(target).toBe(5000);
  });

  it("throws an error if weight is outside valid range", () => {
    expect(() => calculateWaterTarget(10, "light", "female")).toThrow();
    expect(() => calculateWaterTarget(350, "light", "male")).toThrow();
  });
});

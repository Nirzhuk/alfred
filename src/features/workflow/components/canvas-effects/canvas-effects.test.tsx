import { describe, expect, test } from "bun:test";
import { glowStrength, rippleStrength } from "./canvas-effects";

describe("rippleStrength", () => {
  test("lights dots on the crest and fades with age", () => {
    const early = rippleStrength(0.34 * 200, 200);
    const late = rippleStrength(0.34 * 1000, 1000);
    expect(early).toBeGreaterThan(late);
    expect(late).toBeGreaterThan(0);
  });

  test("leaves dots outside the ring and after the wave dark", () => {
    expect(rippleStrength(0, 500)).toBe(0);
    expect(rippleStrength(0.34 * 1300, 1300)).toBe(0);
  });
});

describe("glowStrength", () => {
  test("is brightest at the step's edge and fades out", () => {
    expect(glowStrength(0)).toBe(1);
    expect(glowStrength(36)).toBeCloseTo(0.5);
    expect(glowStrength(200)).toBe(0);
  });
});

import { describe, it, expect } from "vitest";
import { sm2 } from "../../src/srs/engine.js";

describe("SM-2 Spaced Repetition", () => {
  it("sets interval to 1 day on first successful recall", () => {
    const result = sm2(5, 2.5, 0, 0);
    expect(result.intervalDays).toBe(1);
    expect(result.repetitions).toBe(1);
  });

  it("sets interval to 6 days on second successful recall", () => {
    const result = sm2(5, 2.5, 1, 1);
    expect(result.intervalDays).toBe(6);
    expect(result.repetitions).toBe(2);
  });

  it("multiplies interval by ease factor on subsequent recalls", () => {
    const result = sm2(5, 2.5, 6, 2);
    expect(result.intervalDays).toBe(15); // round(6 * 2.5)
    expect(result.repetitions).toBe(3);
  });

  it("resets on failed recall (quality=1)", () => {
    const result = sm2(1, 2.5, 15, 3);
    expect(result.intervalDays).toBe(1);
    expect(result.repetitions).toBe(0);
  });

  it("never drops ease factor below 1.3", () => {
    const result = sm2(1, 1.3, 1, 0);
    expect(result.easeFactor).toBeGreaterThanOrEqual(1.3);
  });

  it("increases ease factor on easy recall", () => {
    const result = sm2(5, 2.5, 6, 2);
    expect(result.easeFactor).toBeGreaterThan(2.5);
  });

  it("decreases ease factor on hard recall", () => {
    const result = sm2(3, 2.5, 6, 2);
    expect(result.easeFactor).toBeLessThan(2.5);
  });

  it("returns a future date for nextReviewAt", () => {
    const result = sm2(5, 2.5, 0, 0);
    expect(result.nextReviewAt.getTime()).toBeGreaterThan(Date.now());
  });
});

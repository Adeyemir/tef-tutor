import type { SM2Result, Quality } from "../types/srs.js";

/**
 * SM-2 Spaced Repetition Algorithm
 *
 * Quality mapping for WhatsApp (3 button limit):
 *   "Again" = 1 (complete fail)
 *   "Hard"  = 3 (recalled with difficulty)
 *   "Easy"  = 5 (instant recall)
 */
export function sm2(
  quality: Quality,
  previousEF: number,
  previousInterval: number,
  previousReps: number
): SM2Result {
  let easeFactor = previousEF;
  let intervalDays: number;
  let repetitions: number;

  if (quality >= 3) {
    // Successful recall
    if (previousReps === 0) {
      intervalDays = 1;
    } else if (previousReps === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(previousInterval * easeFactor);
    }
    repetitions = previousReps + 1;
  } else {
    // Failed — reset to beginning
    intervalDays = 1;
    repetitions = 0;
  }

  // Update ease factor using SM-2 formula
  easeFactor =
    easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));

  // Floor at 1.3
  if (easeFactor < 1.3) easeFactor = 1.3;

  const nextReviewAt = new Date();
  nextReviewAt.setDate(nextReviewAt.getDate() + intervalDays);

  return { easeFactor, intervalDays, repetitions, nextReviewAt };
}

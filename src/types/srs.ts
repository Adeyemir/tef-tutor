export interface Card {
  id: string;
  userId: string;
  front: string;
  back: string;
  contextSentence: string | null;
  audioUrl: string | null;
  category: "vocab" | "grammar" | "expression" | "conjugation";
  theme: string | null;
  cefrLevel: string;
  tefSection: string | null;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: string;
  lastReviewedAt: string | null;
  timesCorrect: number;
  timesIncorrect: number;
  createdAt: string;
}

export interface SM2Result {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: Date;
}

export type Quality = 1 | 3 | 5; // Again | Hard | Easy (maps to WhatsApp's 3 button limit)

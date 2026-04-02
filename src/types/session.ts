export type Mode =
  | "idle"
  | "onboarding"
  | "comprehension_orale"
  | "expression_orale"
  | "comprehension_ecrite"
  | "expression_ecrite"
  | "vocab_drill"
  | "conversation"
  | "menu";

export interface Session {
  id: string;
  userId: string;
  mode: Mode;
  step: string;
  state: Record<string, unknown>;
  messageHistory: Array<{ role: "user" | "assistant"; content: string }>;
  startedAt: string;
  lastActiveAt: string;
  expiresAt: string;
}

export interface CEState {
  passageId: string;
  passageText: string;
  questions: Array<{
    question: string;
    options: string[];
    correct: number;
    explanation: string;
  }>;
  currentQuestionIndex: number;
  answers: Array<{
    questionIndex: number;
    userAnswer: string;
    correct: boolean;
  }>;
}

export interface EEState {
  promptId: string;
  promptText: string;
  taskType: 1 | 2; // 1 = short functional, 2 = argumentative essay
  userResponse: string | null;
  awaitingSubmission: boolean;
}

export interface VocabDrillState {
  cardIds: string[];
  currentIndex: number;
  showingFront: boolean;
  currentCardFront: string;
  currentCardBack: string;
  results: Array<{ cardId: string; quality: number }>;
}

export interface COState {
  passageId: string;
  audioUrl: string;
  transcript: string;
  questions: Array<{
    question: string;
    options: string[];
    correct: number;
    explanation: string;
  }>;
  currentQuestionIndex: number;
  answers: Array<{
    questionIndex: number;
    userAnswer: string;
    correct: boolean;
  }>;
}

export interface EOState {
  promptText: string;
  taskType: string;
  awaitingAudio: boolean;
}

export interface ConversationState {
  topic: string;
  turnCount: number;
}

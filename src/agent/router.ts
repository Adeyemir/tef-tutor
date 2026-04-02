import type { Mode } from "../types/session.js";

const INTENT_PATTERNS: Record<string, RegExp> = {
  comprehension_orale: /\b(listen|audio|écoute|compréhension orale|co\b|listening)/i,
  expression_orale: /\b(speak|parler|oral|pronunciation|eo\b|speaking|voice)/i,
  comprehension_ecrite: /\b(read|lire|passage|compréhension écrite|ce\b|reading)/i,
  expression_ecrite: /\b(writ|écri|rédact|essai|ee\b|writing)/i,
  vocab_drill: /\b(vocab|mot|flashcard|drill|srs|révision|cards|words)/i,
  conversation: /\b(chat|convers|parl|discuss|practice|talk|let'?s chat)/i,
};

const STOP_TRIGGERS = /^(stop|quit|exit|arrête|fin|done)$/i;
const MENU_TRIGGERS = /^(menu|help|aide|start|home)$/i;

export function detectIntent(text: string): Mode | "progress" | "stop" | "menu" | null {
  const trimmed = text.trim();

  if (STOP_TRIGGERS.test(trimmed)) return "stop";
  if (MENU_TRIGGERS.test(trimmed)) return "menu";
  if (/\b(progress|score|stats|niveau|level)\b/i.test(trimmed)) return "progress";

  for (const [mode, pattern] of Object.entries(INTENT_PATTERNS)) {
    if (pattern.test(trimmed)) return mode as Mode;
  }

  return null;
}

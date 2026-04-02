import type { OutgoingMessage } from "../types/whatsapp.js";

// iMessage uses plain text — no interactive buttons or lists.
// We use numbered options and clear formatting instead.

export function textMessage(to: string, body: string): OutgoingMessage {
  return { type: "text", to, body };
}

// Render choices as numbered list (iMessage has no buttons)
export function choiceMessage(
  to: string,
  body: string,
  choices: string[]
): OutgoingMessage {
  const choiceText = choices.map((c, i) => `${i + 1}. ${c}`).join("\n");
  return { type: "text", to, body: `${body}\n\n${choiceText}\n\nReply with a number.` };
}

export function mainMenu(to: string): OutgoingMessage {
  return choiceMessage(to, "What would you like to practice?", [
    "💬 Conversation — chat in French",
    "📇 Vocab Drill — flashcard review",
    "📖 Reading — comprehension exercises",
    "✍️ Writing — get TEF-graded feedback",
    "🎧 Listening — audio comprehension",
    "🎤 Speaking — send voice notes",
    "📊 My Progress — scores & stats",
  ]);
}

export function correctionBlock(
  original: string,
  corrected: string,
  explanation: string
): string {
  return `❌ "${original}"\n✅ "${corrected}"\n💡 ${explanation}`;
}

export function scoreCard(
  section: string,
  score: number,
  maxScore: number,
  cefrEstimate: string
): string {
  const pct = Math.round((score / maxScore) * 100);
  const filled = Math.round(pct / 10);
  const bar = "█".repeat(filled) + "░".repeat(10 - filled);
  return `${section}: ${score}/${maxScore} (${cefrEstimate})\n${bar} ${pct}%`;
}

export function streakMessage(days: number): string {
  if (days === 0) return "Start your streak today!";
  if (days < 7) return `🔥 ${days}-day streak! Keep it going!`;
  if (days < 30) return `🔥 ${days}-day streak! Tu es en feu!`;
  return `🔥 ${days}-day streak! Incroyable!`;
}

// Parse a numbered reply (e.g. "1", "3") into a zero-based index
export function parseChoice(text: string, maxChoices: number): number | null {
  const num = parseInt(text.trim(), 10);
  if (isNaN(num) || num < 1 || num > maxChoices) return null;
  return num - 1;
}

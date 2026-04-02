import type { IncomingMessage, OutgoingMessage } from "../types/whatsapp.js";
import type { Mode } from "../types/session.js";
import { findOrCreateUser, updateStreak } from "../db/users.js";
import { getActiveSession, upsertSession, clearSession } from "../db/sessions.js";
import { detectIntent } from "./router.js";
import { textMessage, mainMenu, parseChoice } from "../transport/message-builder.js";

import { handleOnboarding } from "./modes/onboarding.js";
import { handleConversation } from "./modes/conversation.js";
import { handleVocabDrill } from "./modes/vocab-drill.js";

const MENU_MODES: Mode[] = [
  "conversation",
  "vocab_drill",
  "comprehension_ecrite",
  "expression_ecrite",
  "comprehension_orale",
  "expression_orale",
];

export async function handleMessage(
  msg: IncomingMessage
): Promise<OutgoingMessage[]> {
  const user = await findOrCreateUser(msg.from);

  // Onboarding flow
  if (!user.onboarding_complete) {
    return handleOnboarding(user, msg);
  }

  await updateStreak(user.id);

  const session = await getActiveSession(user.id);
  const text = msg.text?.trim() || "";

  // Stop command — works from any mode
  if (detectIntent(text) === "stop") {
    await clearSession(user.id);
    return [
      textMessage(msg.from, "Session ended. Bonne continuation!"),
      mainMenu(msg.from),
    ];
  }

  // If in active mode, delegate to handler
  if (session && session.mode !== "idle" && session.mode !== "menu") {
    return routeToMode(session.mode, user, session, msg);
  }

  // Menu selection — parse numbered choice
  const choice = parseChoice(text, MENU_MODES.length + 1); // +1 for progress
  if (choice !== null && choice < MENU_MODES.length) {
    return startMode(user.id, msg.from, MENU_MODES[choice]);
  }
  if (choice === MENU_MODES.length) {
    // "My Progress" selected
    return [textMessage(msg.from, "Progress tracking coming soon!")];
  }

  // Free text intent detection
  const intent = detectIntent(text);
  if (intent && intent !== "stop" && intent !== "menu" && intent !== "progress") {
    return startMode(user.id, msg.from, intent as Mode);
  }

  // Default: show menu
  return [mainMenu(msg.from)];
}

async function startMode(
  userId: string,
  to: string,
  mode: Mode
): Promise<OutgoingMessage[]> {
  await upsertSession(userId, { mode, step: "start", state: {} });

  switch (mode) {
    case "conversation":
      return [
        textMessage(
          to,
          `💬 Conversation mode!\n\nI'll chat with you in French and correct mistakes along the way.\n\nType "stop" anytime to end and get your summary.\n\n---\n\nSalut! Comment ça va aujourd'hui?`
        ),
      ];
    case "vocab_drill":
      return [
        textMessage(to, "📇 Loading your flashcards..."),
      ];
    case "comprehension_ecrite":
      return [
        textMessage(to, "📖 Let me find a reading passage at your level..."),
      ];
    case "expression_ecrite":
      return [
        textMessage(
          to,
          `✍️ Writing exercise!\n\n1. Short text (~80 words)\n2. Essay (~200 words)\n\nReply with a number.`
        ),
      ];
    case "comprehension_orale":
      return [
        textMessage(to, "🎧 Preparing a listening exercise..."),
      ];
    case "expression_orale":
      return [
        textMessage(
          to,
          "🎤 Speaking practice!\n\nI'll give you a prompt. Record a voice note with your response.\n\nReady? Say 'yes'!"
        ),
      ];
    default:
      return [mainMenu(to)];
  }
}

async function routeToMode(
  mode: Mode,
  user: any,
  session: any,
  msg: IncomingMessage
): Promise<OutgoingMessage[]> {
  switch (mode) {
    case "conversation":
      return handleConversation(user, session, msg);
    case "vocab_drill":
      return handleVocabDrill(user, session, msg);
    default:
      return [
        textMessage(msg.from, "This mode is coming soon!"),
        mainMenu(msg.from),
      ];
  }
}

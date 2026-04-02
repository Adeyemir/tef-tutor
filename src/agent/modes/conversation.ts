import type { IncomingMessage, OutgoingMessage } from "../../types/whatsapp.js";
import type { Session } from "../../types/session.js";
import type { User } from "../../db/users.js";
import { upsertSession } from "../../db/sessions.js";
import { generate } from "../../llm/gemini.js";
import { buildSystemPrompt } from "../../llm/prompts/system.js";
import { conversationPrompt } from "../../llm/prompts/conversation.js";
import { textMessage } from "../../transport/message-builder.js";

export async function handleConversation(
  user: User,
  session: Session,
  msg: IncomingMessage
): Promise<OutgoingMessage[]> {
  if (msg.type !== "text" || !msg.text) {
    return [textMessage(msg.from, "Send me a text message in French!")];
  }

  // Build message history from session
  const history = session.messageHistory || [];
  history.push({ role: "user", content: msg.text });

  // Keep rolling window of 20 messages
  const trimmedHistory = history.slice(-20);

  const systemPrompt = buildSystemPrompt(user, []);
  const conversationSystemPrompt = `${systemPrompt}\n\n${conversationPrompt(
    user.target_level,
    [], // TODO: load weak areas from DB
    (session.state as any)?.topic
  )}`;

  const response = await generate({
    systemPrompt: conversationSystemPrompt,
    messages: trimmedHistory.map((m) => ({
      role: m.role === "user" ? "user" : "model",
      content: m.content,
    })),
    temperature: 0.8,
  });

  // Update history with assistant response
  trimmedHistory.push({ role: "assistant", content: response });

  // Persist session
  await upsertSession(user.id, {
    mode: "conversation",
    step: "chatting",
    state: {
      ...(session.state || {}),
      turnCount: ((session.state as any)?.turnCount || 0) + 1,
    },
    messageHistory: trimmedHistory,
  });

  return [textMessage(msg.from, response)];
}

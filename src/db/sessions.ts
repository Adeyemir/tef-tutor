import { supabase } from "./client.js";
import type { Session, Mode } from "../types/session.js";

export async function getActiveSession(userId: string): Promise<Session | null> {
  const { data } = await supabase
    .from("sessions")
    .select("*")
    .eq("user_id", userId)
    .gt("expires_at", new Date().toISOString())
    .single();

  if (!data) return null;

  return {
    id: data.id,
    userId: data.user_id,
    mode: data.mode as Mode,
    step: data.step,
    state: data.state,
    messageHistory: data.message_history,
    startedAt: data.started_at,
    lastActiveAt: data.last_active_at,
    expiresAt: data.expires_at,
  };
}

export async function upsertSession(
  userId: string,
  updates: Partial<{
    mode: Mode;
    step: string;
    state: Record<string, unknown>;
    messageHistory: Array<{ role: "user" | "assistant"; content: string }>;
  }>
): Promise<Session> {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 30 * 60 * 1000); // 30 min

  const { data, error } = await supabase
    .from("sessions")
    .upsert(
      {
        user_id: userId,
        mode: updates.mode ?? "idle",
        step: updates.step ?? "start",
        state: updates.state ?? {},
        message_history: updates.messageHistory ?? [],
        last_active_at: now.toISOString(),
        expires_at: expiresAt.toISOString(),
      },
      { onConflict: "user_id" }
    )
    .select()
    .single();

  if (error) throw new Error(`Failed to upsert session: ${error.message}`);

  return {
    id: data.id,
    userId: data.user_id,
    mode: data.mode as Mode,
    step: data.step,
    state: data.state,
    messageHistory: data.message_history,
    startedAt: data.started_at,
    lastActiveAt: data.last_active_at,
    expiresAt: data.expires_at,
  };
}

export async function clearSession(userId: string): Promise<void> {
  await supabase.from("sessions").delete().eq("user_id", userId);
}

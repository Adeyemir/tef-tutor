import { supabase } from "./client.js";

export interface User {
  id: string;
  whatsapp_id: string;
  display_name: string | null;
  target_level: string;
  target_exam: string;
  exam_date: string | null;
  native_language: string;
  daily_goal_minutes: number;
  nudge_enabled: boolean;
  nudge_time: string;
  timezone: string;
  current_streak: number;
  longest_streak: number;
  last_practice_date: string | null;
  onboarding_complete: boolean;
  current_phase: number;
  vocab_count: number;
  created_at: string;
  updated_at: string;
}

export async function findOrCreateUser(whatsappId: string): Promise<User> {
  const { data: existing } = await supabase
    .from("users")
    .select("*")
    .eq("whatsapp_id", whatsappId)
    .single();

  if (existing) return existing as User;

  const { data: created, error } = await supabase
    .from("users")
    .insert({ whatsapp_id: whatsappId })
    .select()
    .single();

  if (error) throw new Error(`Failed to create user: ${error.message}`);
  return created as User;
}

export async function updateUser(
  id: string,
  updates: Partial<User>
): Promise<User> {
  const { data, error } = await supabase
    .from("users")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(`Failed to update user: ${error.message}`);
  return data as User;
}

export async function updateStreak(userId: string): Promise<void> {
  const { data: user } = await supabase
    .from("users")
    .select("current_streak, longest_streak, last_practice_date")
    .eq("id", userId)
    .single();

  if (!user) return;

  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

  let newStreak = user.current_streak;

  if (user.last_practice_date === today) {
    return; // already practiced today
  } else if (user.last_practice_date === yesterday) {
    newStreak += 1;
  } else {
    newStreak = 1; // streak broken, start fresh
  }

  await supabase
    .from("users")
    .update({
      current_streak: newStreak,
      longest_streak: Math.max(newStreak, user.longest_streak),
      last_practice_date: today,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);
}

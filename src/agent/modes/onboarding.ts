import type { IncomingMessage, OutgoingMessage } from "../../types/whatsapp.js";
import type { User } from "../../db/users.js";
import { updateUser } from "../../db/users.js";
import { upsertSession, getActiveSession } from "../../db/sessions.js";
import { textMessage, choiceMessage, mainMenu, parseChoice } from "../../transport/message-builder.js";

export async function handleOnboarding(
  user: User,
  msg: IncomingMessage
): Promise<OutgoingMessage[]> {
  const session = await getActiveSession(user.id);
  const step = (session?.state?.onboardingStep as string) || "welcome";

  switch (step) {
    case "welcome":
      return startOnboarding(user, msg);
    case "ask_name":
      return handleName(user, msg);
    case "ask_level":
      return handleLevel(user, msg);
    case "ask_exam":
      return handleExam(user, msg);
    case "ask_goal":
      return handleGoal(user, msg);
    default:
      return startOnboarding(user, msg);
  }
}

async function startOnboarding(
  user: User,
  msg: IncomingMessage
): Promise<OutgoingMessage[]> {
  await upsertSession(user.id, {
    mode: "onboarding",
    step: "ask_name",
    state: { onboardingStep: "ask_name" },
  });

  return [
    textMessage(
      msg.from,
      `Bienvenue! Welcome to your French tutor! 🇫🇷

Did you know you already speak French? Words like "restaurant", "café", "hotel", "reservation", "information" — all French.

By the end of our first session, you'll be building real sentences.

But first — what should I call you?`
    ),
  ];
}

async function handleName(
  user: User,
  msg: IncomingMessage
): Promise<OutgoingMessage[]> {
  const name = msg.text?.trim() || "there";

  await updateUser(user.id, { display_name: name });
  await upsertSession(user.id, {
    mode: "onboarding",
    step: "ask_level",
    state: { onboardingStep: "ask_level" },
  });

  return [
    choiceMessage(
      msg.from,
      `Nice to meet you, ${name}!\n\nHave you studied any French before?`,
      ["Never — total beginner", "A little — know some basics", "Intermediate — I can hold a conversation"]
    ),
  ];
}

async function handleLevel(
  user: User,
  msg: IncomingMessage
): Promise<OutgoingMessage[]> {
  const choice = parseChoice(msg.text || "", 3);

  let phase = 1;
  if (choice === 1) phase = 1; // a little
  if (choice === 2) phase = 2; // intermediate

  await updateUser(user.id, { current_phase: phase });
  await upsertSession(user.id, {
    mode: "onboarding",
    step: "ask_exam",
    state: { onboardingStep: "ask_exam", phase },
  });

  return [
    choiceMessage(
      msg.from,
      "Got it! Which TEF exam are you preparing for?",
      ["TEF Canada", "TEF General", "Not sure yet"]
    ),
  ];
}

async function handleExam(
  user: User,
  msg: IncomingMessage
): Promise<OutgoingMessage[]> {
  const choice = parseChoice(msg.text || "", 3);

  let exam = "TEF_CANADA";
  if (choice === 1) exam = "TEF_IRN";
  // choice === 2 or null: default to TEF_CANADA

  await updateUser(user.id, { target_exam: exam });
  await upsertSession(user.id, {
    mode: "onboarding",
    step: "ask_goal",
    state: { onboardingStep: "ask_goal" },
  });

  return [
    choiceMessage(
      msg.from,
      "How many minutes per day do you want to practice?",
      ["10 minutes", "15 minutes", "30 minutes"]
    ),
  ];
}

async function handleGoal(
  user: User,
  msg: IncomingMessage
): Promise<OutgoingMessage[]> {
  const choice = parseChoice(msg.text || "", 3);

  let minutes = 15;
  if (choice === 0) minutes = 10;
  if (choice === 2) minutes = 30;

  await updateUser(user.id, {
    daily_goal_minutes: minutes,
    onboarding_complete: true,
  });
  await upsertSession(user.id, { mode: "idle", step: "start", state: {} });

  return [
    textMessage(
      msg.from,
      `Parfait! You're all set, ${user.display_name}! 🎉

Here's how this works:
• I'll teach you French through conversations, drills, and exercises
• We start simple and build up to TEF level
• No memorizing — I repeat things naturally until they stick
• Mistakes are welcome — that's how you learn

Pick a mode below to start, or just say "let's chat" for a French conversation!`
    ),
    mainMenu(msg.from),
  ];
}

import type { IncomingMessage, OutgoingMessage } from "../../types/whatsapp.js";
import type { Session, VocabDrillState } from "../../types/session.js";
import type { User } from "../../db/users.js";
import { upsertSession } from "../../db/sessions.js";
import { supabase } from "../../db/client.js";
import { sm2 } from "../../srs/engine.js";
import type { Quality } from "../../types/srs.js";
import { textMessage, parseChoice } from "../../transport/message-builder.js";

const DRILL_SIZE = 10;

export async function handleVocabDrill(
  user: User,
  session: Session,
  msg: IncomingMessage
): Promise<OutgoingMessage[]> {
  const state = session.state as unknown as VocabDrillState | undefined;

  if (!state || !state.cardIds || state.cardIds.length === 0) {
    return loadCards(user, msg.from);
  }

  if (state.showingFront) {
    return showAnswer(user, state, msg);
  }

  return handleRating(user, state, msg);
}

async function loadCards(
  user: User,
  to: string
): Promise<OutgoingMessage[]> {
  const { data: dueCards } = await supabase
    .from("cards")
    .select("*")
    .eq("user_id", user.id)
    .lte("next_review_at", new Date().toISOString())
    .order("next_review_at", { ascending: true })
    .limit(DRILL_SIZE);

  if (!dueCards || dueCards.length === 0) {
    return [
      textMessage(
        to,
        "No cards due for review! Come back later, or say \"let's chat\" to learn new words in conversation."
      ),
    ];
  }

  const firstCard = dueCards[0];
  const state: VocabDrillState = {
    cardIds: dueCards.map((c) => c.id),
    currentIndex: 0,
    showingFront: true,
    currentCardFront: firstCard.front,
    currentCardBack: firstCard.back,
    results: [],
  };

  await upsertSession(user.id, {
    mode: "vocab_drill",
    step: "drilling",
    state: state as unknown as Record<string, unknown>,
  });

  const context = firstCard.context_sentence
    ? `\n"${firstCard.context_sentence}"`
    : "";

  return [
    textMessage(
      to,
      `📇 Vocab Drill — ${dueCards.length} cards\n\nCard 1/${dueCards.length}:\n\n${firstCard.front}${context}\n\nWhat does this mean? Take a guess, then reply "show" to see the answer.`
    ),
  ];
}

async function showAnswer(
  user: User,
  state: VocabDrillState,
  msg: IncomingMessage
): Promise<OutgoingMessage[]> {
  const newState: VocabDrillState = { ...state, showingFront: false };

  await upsertSession(user.id, {
    mode: "vocab_drill",
    step: "rating",
    state: newState as unknown as Record<string, unknown>,
  });

  return [
    textMessage(
      msg.from,
      `${state.currentCardFront} → ${state.currentCardBack}\n\nHow well did you know it?\n\n1. Again — didn't know it\n2. Hard — recalled with effort\n3. Easy — knew it instantly`
    ),
  ];
}

async function handleRating(
  user: User,
  state: VocabDrillState,
  msg: IncomingMessage
): Promise<OutgoingMessage[]> {
  const choice = parseChoice(msg.text || "", 3);

  let quality: Quality = 3;
  if (choice === 0) quality = 1; // Again
  if (choice === 2) quality = 5; // Easy

  const cardId = state.cardIds[state.currentIndex];
  const { data: card } = await supabase
    .from("cards")
    .select("ease_factor, interval_days, repetitions, times_correct, times_incorrect")
    .eq("id", cardId)
    .single();

  if (card) {
    const result = sm2(
      quality,
      card.ease_factor,
      card.interval_days,
      card.repetitions
    );

    await supabase
      .from("cards")
      .update({
        ease_factor: result.easeFactor,
        interval_days: result.intervalDays,
        repetitions: result.repetitions,
        next_review_at: result.nextReviewAt.toISOString(),
        last_reviewed_at: new Date().toISOString(),
        times_correct: quality >= 3 ? card.times_correct + 1 : card.times_correct,
        times_incorrect: quality < 3 ? card.times_incorrect + 1 : card.times_incorrect,
      })
      .eq("id", cardId);
  }

  const nextIndex = state.currentIndex + 1;
  const results = [...state.results, { cardId, quality }];

  if (nextIndex >= state.cardIds.length) {
    const correct = results.filter((r) => r.quality >= 3).length;
    await upsertSession(user.id, { mode: "idle", step: "start", state: {} });

    return [
      textMessage(
        msg.from,
        `📇 Drill complete!\n\n${correct}/${results.length} cards recalled successfully.\n\nThese cards will come back at the right time. Beau travail!`
      ),
    ];
  }

  const { data: nextCard } = await supabase
    .from("cards")
    .select("front, back, context_sentence")
    .eq("id", state.cardIds[nextIndex])
    .single();

  if (!nextCard) {
    return [textMessage(msg.from, "Error loading next card. Type \"menu\" to start over.")];
  }

  const newState: VocabDrillState = {
    ...state,
    currentIndex: nextIndex,
    showingFront: true,
    currentCardFront: nextCard.front,
    currentCardBack: nextCard.back,
    results,
  };

  await upsertSession(user.id, {
    mode: "vocab_drill",
    step: "drilling",
    state: newState as unknown as Record<string, unknown>,
  });

  const cardNum = nextIndex + 1;
  const total = state.cardIds.length;
  const context = nextCard.context_sentence
    ? `\n"${nextCard.context_sentence}"`
    : "";

  return [
    textMessage(
      msg.from,
      `Card ${cardNum}/${total}:\n\n${nextCard.front}${context}\n\nGuess, then reply "show".`
    ),
  ];
}

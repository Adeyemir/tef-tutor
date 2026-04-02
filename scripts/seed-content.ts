/**
 * Seeds initial vocab cards for Phase 1 (A0→A1) beginners.
 *
 * Based on Paul Noble's cognate-first approach + the curriculum's Phase 1 topics:
 * greetings, numbers, food, family, basic verbs.
 *
 * Run: npx tsx scripts/seed-content.ts
 */

import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

// Phase 1 starter cards — cognates and high-frequency words
const STARTER_CARDS = [
  // Cognates (Paul Noble style — "you already know this!")
  { front: "le restaurant", back: "the restaurant", context: "J'ai réservé un restaurant.", theme: "food", category: "vocab" as const },
  { front: "le café", back: "the café / coffee", context: "Je voudrais un café, s'il vous plaît.", theme: "food", category: "vocab" as const },
  { front: "l'hôtel", back: "the hotel", context: "L'hôtel est magnifique.", theme: "travel", category: "vocab" as const },
  { front: "la réservation", back: "the reservation", context: "J'ai fait une réservation.", theme: "travel", category: "vocab" as const },
  { front: "l'information", back: "the information", context: "J'ai besoin d'information.", theme: "general", category: "vocab" as const },
  { front: "la situation", back: "the situation", context: "La situation est compliquée.", theme: "general", category: "vocab" as const },
  { front: "la nation", back: "the nation", context: "C'est une grande nation.", theme: "general", category: "vocab" as const },
  { front: "possible", back: "possible", context: "C'est possible.", theme: "general", category: "vocab" as const },
  { front: "impossible", back: "impossible", context: "C'est impossible!", theme: "general", category: "vocab" as const },
  { front: "important", back: "important", context: "C'est très important.", theme: "general", category: "vocab" as const },

  // Core verbs
  { front: "j'ai", back: "I have", context: "J'ai visité Paris.", theme: "verbs", category: "grammar" as const },
  { front: "je suis", back: "I am", context: "Je suis content.", theme: "verbs", category: "grammar" as const },
  { front: "je voudrais", back: "I would like", context: "Je voudrais un café.", theme: "verbs", category: "grammar" as const },
  { front: "je vais", back: "I am going to", context: "Je vais au restaurant.", theme: "verbs", category: "grammar" as const },
  { front: "c'est", back: "it is / this is", context: "C'est bon!", theme: "verbs", category: "grammar" as const },

  // Greetings
  { front: "bonjour", back: "hello / good day", context: "Bonjour, comment allez-vous?", theme: "greetings", category: "expression" as const },
  { front: "bonsoir", back: "good evening", context: "Bonsoir, madame.", theme: "greetings", category: "expression" as const },
  { front: "merci", back: "thank you", context: "Merci beaucoup!", theme: "greetings", category: "expression" as const },
  { front: "s'il vous plaît", back: "please (formal)", context: "Un café, s'il vous plaît.", theme: "greetings", category: "expression" as const },
  { front: "excusez-moi", back: "excuse me", context: "Excusez-moi, où est la gare?", theme: "greetings", category: "expression" as const },

  // Food & drink
  { front: "l'eau", back: "water", context: "Je voudrais de l'eau, s'il vous plaît.", theme: "food", category: "vocab" as const },
  { front: "le vin", back: "wine", context: "Un verre de vin rouge.", theme: "food", category: "vocab" as const },
  { front: "le pain", back: "bread", context: "Le pain est délicieux.", theme: "food", category: "vocab" as const },
  { front: "le fromage", back: "cheese", context: "J'adore le fromage français.", theme: "food", category: "vocab" as const },
  { front: "le poulet", back: "chicken", context: "Je vais prendre le poulet.", theme: "food", category: "vocab" as const },

  // Numbers
  { front: "un / une", back: "one", context: "Un café, s'il vous plaît.", theme: "numbers", category: "vocab" as const },
  { front: "deux", back: "two", context: "Deux personnes.", theme: "numbers", category: "vocab" as const },
  { front: "trois", back: "three", context: "Trois jours.", theme: "numbers", category: "vocab" as const },
  { front: "quatre", back: "four", context: "Quatre heures.", theme: "numbers", category: "vocab" as const },
  { front: "cinq", back: "five", context: "Cinq minutes.", theme: "numbers", category: "vocab" as const },

  // Survival phrases
  { front: "je ne comprends pas", back: "I don't understand", context: "Désolé, je ne comprends pas.", theme: "survival", category: "expression" as const },
  { front: "parlez-vous anglais?", back: "do you speak English?", context: "Excusez-moi, parlez-vous anglais?", theme: "survival", category: "expression" as const },
  { front: "où est...?", back: "where is...?", context: "Où est la gare?", theme: "survival", category: "expression" as const },
  { front: "combien ça coûte?", back: "how much does it cost?", context: "Combien ça coûte?", theme: "survival", category: "expression" as const },
  { front: "l'addition", back: "the bill/check", context: "L'addition, s'il vous plaît.", theme: "food", category: "expression" as const },
];

async function seed() {
  console.log("Seeding starter vocabulary cards...");

  // Note: These are template cards. In production, they're cloned per-user
  // when a user starts their first vocab drill.
  const { data, error } = await supabase.from("content").insert(
    STARTER_CARDS.map((card) => ({
      content_type: "vocab_set",
      tef_section: "LS",
      cefr_level: "A1",
      title: card.front,
      body: JSON.stringify({
        front: card.front,
        back: card.back,
        context_sentence: card.context,
        category: card.category,
        theme: card.theme,
      }),
      theme: card.theme,
    }))
  );

  if (error) {
    console.error("Seed error:", error);
    process.exit(1);
  }

  console.log(`Seeded ${STARTER_CARDS.length} starter cards.`);
}

seed();

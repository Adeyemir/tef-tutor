import "dotenv/config";

export const config = {
  gemini: {
    apiKey: process.env.GEMINI_API_KEY!,
    model: "gemini-2.5-flash-preview-05-20",
    maxRPM: 15,
    maxRPD: 1500,
  },
  supabase: {
    url: process.env.SUPABASE_URL!,
    anonKey: process.env.SUPABASE_ANON_KEY!,
  },
  photon: {
    apiKey: process.env.PHOTON_API_KEY!,
  },
  server: {
    port: parseInt(process.env.PORT || "3000", 10),
  },
} as const;

// TEF scoring thresholds per section
export const TEF_THRESHOLDS = {
  CO: { max: 360, A2: 127, B1: 181, B2: 253, C1: 316 },
  CE: { max: 300, A2: 106, B1: 151, B2: 211, C1: 263 },
  EO: { max: 450, A2: 159, B1: 226, B2: 316, C1: 393 },
  EE: { max: 450, A2: 159, B1: 226, B2: 316, C1: 393 },
  LS: { max: 240, A2: 85, B1: 121, B2: 169, C1: 210 },
} as const;

// CEFR levels in order
export const CEFR_LEVELS = ["A0", "A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type CEFRLevel = (typeof CEFR_LEVELS)[number];

// Vocab targets per curriculum phase
export const PHASE_TARGETS = {
  1: { months: "1-3", level: "A1-A2", vocabTarget: 800 },
  2: { months: "4-6", level: "A2-B1", vocabTarget: 2000 },
  3: { months: "7-9", level: "B1", vocabTarget: 4000 },
  4: { months: "10-12", level: "B1-B2", vocabTarget: 6000 },
  5: { months: "13-18", level: "B2-C1", vocabTarget: 8000 },
} as const;

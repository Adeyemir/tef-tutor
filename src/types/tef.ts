export type TEFSection = "CO" | "CE" | "EO" | "EE" | "LS";

export interface TEFScoreBreakdown {
  CO: number;
  CE: number;
  EO: number;
  EE: number;
  LS: number;
  total: number;
  estimatedCEFR: string;
}

export interface EEScores {
  task: number; // 0-5
  coherence: number; // 0-5
  vocabulary: number; // 0-5
  grammar: number; // 0-5
  total: number;
}

export interface EOScores {
  pronunciation: number; // 0-5
  grammar: number; // 0-5
  vocabulary: number; // 0-5
  task: number; // 0-5
  sociolinguistic: number; // 0-5
  total: number;
}

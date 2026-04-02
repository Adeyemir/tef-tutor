CREATE TABLE cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Card content
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  context_sentence TEXT,
  audio_url TEXT,

  -- Categorization
  category TEXT NOT NULL DEFAULT 'vocab'
    CHECK (category IN ('vocab','grammar','expression','conjugation')),
  theme TEXT,
  cefr_level TEXT DEFAULT 'A1'
    CHECK (cefr_level IN ('A1','A2','B1','B2','C1','C2')),
  tef_section TEXT
    CHECK (tef_section IN ('CO','CE','EO','EE','LS')),

  -- SM-2 SRS fields
  ease_factor REAL DEFAULT 2.5,
  interval_days INT DEFAULT 0,
  repetitions INT DEFAULT 0,
  next_review_at TIMESTAMPTZ DEFAULT now(),
  last_reviewed_at TIMESTAMPTZ,

  -- Performance
  times_correct INT DEFAULT 0,
  times_incorrect INT DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_cards_user_review ON cards(user_id, next_review_at);
CREATE INDEX idx_cards_user_category ON cards(user_id, category, cefr_level);

CREATE TABLE content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  content_type TEXT NOT NULL
    CHECK (content_type IN ('reading_passage','audio_passage','writing_prompt','vocab_set')),
  tef_section TEXT NOT NULL,
  cefr_level TEXT NOT NULL,

  title TEXT,
  body TEXT NOT NULL,
  audio_url TEXT,
  questions JSONB DEFAULT '[]',

  theme TEXT,
  word_count INT,
  difficulty_score REAL,
  times_used INT DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_content_type_level ON content(content_type, cefr_level, times_used);

CREATE TABLE progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  tef_section TEXT NOT NULL
    CHECK (tef_section IN ('CO','CE','EO','EE','LS')),
  activity_type TEXT NOT NULL,
  score REAL,
  max_possible REAL,
  details JSONB DEFAULT '{}',
  weak_areas TEXT[] DEFAULT '{}',
  estimated_tef_score INT,
  estimated_cefr TEXT,

  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_progress_user_section ON progress(user_id, tef_section, created_at DESC);
CREATE INDEX idx_progress_user_date ON progress(user_id, created_at DESC);

CREATE TABLE weak_areas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  area TEXT NOT NULL,
  tef_section TEXT NOT NULL,
  error_count INT DEFAULT 1,
  last_seen_at TIMESTAMPTZ DEFAULT now(),
  resolved BOOLEAN DEFAULT false,

  UNIQUE (user_id, area, tef_section)
);

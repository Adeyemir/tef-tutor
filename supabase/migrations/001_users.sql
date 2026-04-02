CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  whatsapp_id TEXT UNIQUE NOT NULL,
  display_name TEXT,

  -- TEF targeting
  target_level TEXT DEFAULT 'B2'
    CHECK (target_level IN ('A1','A2','B1','B2','C1','C2')),
  target_exam TEXT DEFAULT 'TEF_CANADA'
    CHECK (target_exam IN ('TEF_CANADA','TEF_IRN','TEFAQ','TEF_ETUDES')),
  exam_date DATE,

  -- Preferences
  native_language TEXT DEFAULT 'en',
  daily_goal_minutes INT DEFAULT 15,
  nudge_enabled BOOLEAN DEFAULT true,
  nudge_time TIME DEFAULT '09:00',
  timezone TEXT DEFAULT 'Africa/Lagos',

  -- Progress
  current_phase INT DEFAULT 1,
  vocab_count INT DEFAULT 0,
  current_streak INT DEFAULT 0,
  longest_streak INT DEFAULT 0,
  last_practice_date DATE,

  -- Onboarding
  onboarding_complete BOOLEAN DEFAULT false,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_users_whatsapp ON users(whatsapp_id);
CREATE INDEX idx_users_nudge ON users(nudge_enabled, nudge_time) WHERE nudge_enabled = true;

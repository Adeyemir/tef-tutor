CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  mode TEXT NOT NULL DEFAULT 'idle'
    CHECK (mode IN (
      'idle','onboarding',
      'comprehension_orale','expression_orale',
      'comprehension_ecrite','expression_ecrite',
      'vocab_drill','conversation','menu'
    )),
  step TEXT DEFAULT 'start',
  state JSONB DEFAULT '{}',
  message_history JSONB DEFAULT '[]',

  started_at TIMESTAMPTZ DEFAULT now(),
  last_active_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ DEFAULT now() + INTERVAL '30 minutes',

  CONSTRAINT one_active_session UNIQUE (user_id)
);

CREATE INDEX idx_sessions_user ON sessions(user_id);
CREATE INDEX idx_sessions_expiry ON sessions(expires_at);

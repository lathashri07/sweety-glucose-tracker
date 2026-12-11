CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reminder_date DATE NOT NULL,
  title VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  reading_count INTEGER NOT NULL DEFAULT 0,
  remaining_count INTEGER NOT NULL DEFAULT 4,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT uq_notifications_user_date UNIQUE (user_id, reminder_date)
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_created
  ON notifications (user_id, reminder_date DESC, updated_at DESC);
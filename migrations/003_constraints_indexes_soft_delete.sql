DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_users_role') THEN
    ALTER TABLE users
      ADD CONSTRAINT chk_users_role CHECK (role IN ('parent', 'staff'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_applications_status') THEN
    ALTER TABLE applications
      ADD CONSTRAINT chk_applications_status CHECK (status IN ('pending', 'approved', 'waitlist', 'rejected'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_tour_requests_status') THEN
    ALTER TABLE tour_requests
      ADD CONSTRAINT chk_tour_requests_status CHECK (status IN ('scheduled', 'completed', 'cancelled'));
  END IF;
END $$;

ALTER TABLE tour_requests
  ALTER COLUMN preferred_date TYPE DATE
  USING (
    CASE
      WHEN preferred_date ~ '^\d{4}-\d{2}-\d{2}$' THEN preferred_date::DATE
      ELSE CURRENT_DATE
    END
  );

ALTER TABLE applications
  ADD COLUMN IF NOT EXISTS reviewed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

ALTER TABLE tour_requests
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS reviewed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_applications_user_id ON applications (user_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications (status);
CREATE INDEX IF NOT EXISTS idx_applications_created_at ON applications (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_not_deleted ON applications (deleted_at) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_tour_requests_not_deleted ON tour_requests (deleted_at) WHERE deleted_at IS NULL;
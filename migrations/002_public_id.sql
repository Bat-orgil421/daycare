ALTER TABLE users ADD COLUMN IF NOT EXISTS public_id TEXT;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS public_id TEXT;
ALTER TABLE tour_requests ADD COLUMN IF NOT EXISTS public_id TEXT;

UPDATE users
SET public_id = substr(md5(random()::text || clock_timestamp()::text || id::text), 1, 12)
WHERE public_id IS NULL;

UPDATE applications
SET public_id = substr(md5(random()::text || clock_timestamp()::text || id::text), 1, 12)
WHERE public_id IS NULL;

UPDATE tour_requests
SET public_id = substr(md5(random()::text || clock_timestamp()::text || id::text), 1, 12)
WHERE public_id IS NULL;

ALTER TABLE users ALTER COLUMN public_id SET NOT NULL;
ALTER TABLE applications ALTER COLUMN public_id SET NOT NULL;
ALTER TABLE tour_requests ALTER COLUMN public_id SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_public_id ON users (public_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_applications_public_id ON applications (public_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_tour_requests_public_id ON tour_requests (public_id);

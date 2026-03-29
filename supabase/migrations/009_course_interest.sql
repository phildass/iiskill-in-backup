-- Migration 009: course_interest table + RPC for anonymous voting
--
-- Tracks anonymous "Vote for this Course" clicks on the coming-soon cards.
-- No PII stored — just a course slug and an integer counter.
-- The increment_course_interest(row_id) RPC is called from the client-side
-- ComingSoonButton component.

CREATE TABLE IF NOT EXISTS course_interest (
  course_id   TEXT        PRIMARY KEY,
  vote_count  INTEGER     NOT NULL DEFAULT 0,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Allow anyone (anon role) to read vote counts
ALTER TABLE course_interest ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read course_interest"
  ON course_interest FOR SELECT
  TO anon, authenticated
  USING (true);

-- No direct INSERT/UPDATE policy: all writes go through the
-- SECURITY DEFINER RPC `increment_course_interest` which bypasses RLS.
-- This prevents clients from manipulating vote counts directly.

-- Atomic upsert + increment function callable from the client SDK
CREATE OR REPLACE FUNCTION increment_course_interest(row_id TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO course_interest (course_id, vote_count, updated_at)
  VALUES (row_id, 1, NOW())
  ON CONFLICT (course_id)
  DO UPDATE SET
    vote_count = course_interest.vote_count + 1,
    updated_at = NOW();
END;
$$;

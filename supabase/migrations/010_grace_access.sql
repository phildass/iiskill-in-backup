-- ─────────────────────────────────────────────────────────────────────────────
-- 010_grace_access.sql
--
-- Adds a 24-hour "grace access" mechanism to the purchases table.
--
-- When a user completes a payment attempt but the webhook is delayed or the
-- funds have not yet settled, the backend can grant temporary access for 24 h
-- by setting is_grace_access = true and grace_period_expiry = now() + 24 h.
--
-- Access is automatically revoked by the application when:
--   1. grace_period_expiry < now()  (timer expired, status still not 'paid')
-- Access is upgraded to permanent when:
--   2. status = 'paid'  (webhook confirms payment — grace flags are cleared)
-- ─────────────────────────────────────────────────────────────────────────────

ALTER TABLE purchases
  ADD COLUMN IF NOT EXISTS is_grace_access      BOOLEAN     NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS grace_period_expiry  TIMESTAMPTZ;

-- Index so the access-control query stays fast
CREATE INDEX IF NOT EXISTS purchases_grace_idx
  ON purchases (user_id, course_id, is_grace_access, grace_period_expiry);

COMMENT ON COLUMN purchases.is_grace_access IS
  'True while the user is on a 24-hour temporary access pass pending payment confirmation.';

COMMENT ON COLUMN purchases.grace_period_expiry IS
  'Timestamp after which temporary access expires if the purchase is still not paid.';

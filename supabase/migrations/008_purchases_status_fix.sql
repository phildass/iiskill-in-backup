-- ─────────────────────────────────────────────────────────────────────────────
-- 008_purchases_status_fix.sql
-- Fixes the "Something went wrong" error during checkout/callback by ensuring
-- the purchases_status_check constraint accepts the 'paid' status value that
-- the payment webhook emits after a successful Razorpay capture.
-- ─────────────────────────────────────────────────────────────────────────────

ALTER TABLE purchases DROP CONSTRAINT IF EXISTS purchases_status_check;

ALTER TABLE purchases ADD CONSTRAINT purchases_status_check
  CHECK (status IN ('pending', 'completed', 'failed', 'paid'));

# Parity Target: endbackup UX

> **Note:** This document lists what iiskills-in must match from `phildass/iiskills-cloud/endbackup` in terms of **user-visible behaviour and routes**.  
> The implementation is fully redesigned — no code is copied from endbackup.

---

## Routes & Navigation

| Route | endbackup intent | iiskills-in implementation |
|-------|-----------------|---------------------------|
| `/` | Landing page with hero + course grid | ✅ Implemented in `apps/main/app/page.tsx` |
| `/login` | Supabase email/password login | ✅ `apps/main/app/login/page.tsx` |
| `/register` | New user registration | ✅ `apps/main/app/register/page.tsx` |
| `/dashboard` | Authenticated user dashboard | ✅ `apps/main/app/dashboard/page.tsx` |
| `/admin` | Admin panel (password-gated) | ✅ `apps/main/app/admin/page.tsx` |
| `/certificates` | User's issued certificates (list + download) | ✅ `apps/main/app/certificates/page.tsx` |
| `/verify/[certificateNo]` | Public certificate verification | ✅ `apps/main/app/verify/[certificateNo]/page.tsx` |
| `/checkout` | Razorpay payment checkout | ✅ `apps/main/app/checkout/page.tsx` |
| `/auth/callback` | Supabase Auth OAuth callback | ✅ `apps/main/app/auth/callback/route.ts` |

---

## Universal Navigation Bar

| Link | Condition | iiskills-in |
|------|-----------|-------------|
| Home | Always | ✅ |
| All Courses | Always | ✅ |
| Register | Logged out | ✅ |
| Login | Logged out | ✅ |
| Dashboard | Logged in | ✅ |
| My Certificates | Logged in | ✅ |
| Admin Panel | ADMIN role | ✅ |
| Sign Out | Logged in | ✅ |

All links use absolute `https://iiskills.in` URLs so the nav works from any sub-domain.

---

## Dashboard Tabs (User)

| Tab | endbackup intent | iiskills-in |
|-----|-----------------|-------------|
| Overview | Welcome + stats | ✅ |
| My Courses | Course list with access status | ✅ |
| Messages | Placeholder | ✅ |
| Support | Ticket form stub | ✅ |
| Profile | User profile details | ✅ |
| My Certificates | Certificate list + download | ✅ tab added |

---

## Admin Dashboard

| Feature | endbackup intent | iiskills-in |
|---------|-----------------|-------------|
| Site statistics | Total sites/courses/lessons | ✅ |
| User management link | Link to Supabase or user list | ✅ |
| Entitlements | Grant/revoke access | ✅ stub |
| Issue certificate | Admin issues a certificate | ✅ |
| Audit log | Link (future) | stub |
| Settings | Link (future) | stub |

---

## Paid Gating UX

When a user is **not entitled** to a paid course:

1. `AccessGuard` wraps lesson/curriculum content.
2. `PaywallUI` is shown with a "Buy Course" CTA.
3. The CTA links to `https://iiskills.in/checkout?appId=<id>&courseId=<id>&returnUrl=<current-url>`.
4. After payment, Razorpay webhook grants the entitlement; user is redirected back.

---

## Certificates UX

1. Admin issues certificate from `/admin` → calls `POST /api/admin/issue-certificate`.
2. User sees their certificates at `/certificates` → can download each as PDF.
3. Anyone can verify a certificate at `/verify/<certificate_no>`.
4. PDF uses browser `window.print()` with a dedicated print CSS — no server-side binary needed.

---

## Intentional Deviations from endbackup

| Deviation | Reason |
|-----------|--------|
| Auth via Supabase Auth (not custom JWT) | Cleaner, more secure, built-in refresh |
| Roles in `profiles` table (not JWT claims) | Easier to update without token re-issue |
| Payments via Razorpay (INR-first) | Better fit for India market |
| PDF download via `window.print()` | Zero server dependencies, works offline |
| Entitlements granted by webhook only | Prevents race conditions / replay attacks |

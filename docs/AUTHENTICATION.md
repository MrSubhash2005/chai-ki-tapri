# 🔐 Authentication & Session Security — CHAI KI TAPRI

## Overview

CHAI KI TAPRI uses strict MongoDB-backed authentication for all administrative routes and APIs. There are **no hardcoded credentials**, **no demo login bypasses**, and **no client-side-only protections**.

---

## 1. Initial Admin Creation (`scripts/create-admin.ts`)

Before logging into `/admin`, create your administrator account directly in MongoDB using the interactive CLI script:

```bash
npm run create-admin
```

Or pass arguments directly (not recommended in shared shell histories):
```bash
npx tsx scripts/create-admin.ts admin@example.com "StrongPass123" "tapriadmin" "Tapri Admin"
```

### Password Policy
- Minimum **8 characters**
- At least one **uppercase** letter (`A–Z`)
- At least one **lowercase** letter (`a–z`)
- At least one **digit** (`0–9`)
- Hashed with `bcryptjs` (salt rounds: 12) before storage in MongoDB (`adminusers` collection).

---

## 2. Login Flow (`/admin/login` → `POST /api/auth/login`)

1. Unauthenticated visits to `/admin` are redirected server-side (via `middleware.ts` and `app/admin/page.tsx`) to `/admin/login`.
2. The admin enters **Username or Email** and **Password**.
3. `POST /api/auth/login` enforces sliding-window **rate limiting** (10 attempts per 15 minutes per IP, returning `HTTP 429` if exceeded).
4. Credentials are verified strictly against MongoDB `AdminUser`.
5. On success, any stale cookie is deleted to prevent **session fixation**, and a signed JWT containing a unique `jti` and `tokenVersion` is stored in an `HttpOnly`, `SameSite=Lax`, `Secure` (in production) cookie (`tapri_admin_token`).

---

## 3. Session Verification & Invalidation

- Every protected API route uses `requireAdminSession()`, which:
  1. Verifies the JWT signature using `process.env.AUTH_SECRET`.
  2. Looks up the `AdminUser` in MongoDB and confirms `user.tokenVersion === payload.tokenVersion`.
  3. Returns `HTTP 401` immediately if the token is missing, invalid, or revoked.
- **Password Change (`POST /api/admin/profile/password`)**: Requires current password verification, increments `tokenVersion` in MongoDB (revoking all prior sessions), and issues a fresh session cookie.
- **Logout All Sessions (`POST /api/admin/profile/logout-all`)**: Increments `tokenVersion` in MongoDB and deletes the cookie.
- **Audit Logging**: All logins, failed login attempts, logouts, password changes, and session revocations are recorded in the `activitylogs` collection.

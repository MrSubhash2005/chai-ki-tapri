# 🛡️ Security Architecture & Best Practices

## 1. Secrets Management
- All sensitive variables (`MONGODB_URI`, `AUTH_SECRET`, `GEMINI_API_KEY`, etc.) remain strictly on the server and are never exposed via `NEXT_PUBLIC_` prefixes.
- In-memory fallbacks ensure demo safety without publishing production credentials.

## 2. Admin Authentication
- Passwords hashed using `bcryptjs` with salt rounds (10).
- Admin sessions use digitally signed JSON Web Tokens (JWT) stored exclusively in `HttpOnly`, `SameSite=Lax`, and `Secure` (production) cookies.
- JavaScript cannot access the session token, protecting against Cross-Site Scripting (XSS) token theft.

## 3. Input Validation & Anti-Spam
- All user input (feedback messages, song suggestions) is sanitized and capped in character length.
- MongoDB queries use Mongoose model sanitization preventing NoSQL injection.

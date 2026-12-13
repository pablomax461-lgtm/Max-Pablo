# Security Specification — Red Square Villas Double-Web Platform

## 1. Data Invariants
1. **Public Catalog vs. Private PII**: `venueSettings`, `diningItems`, `nightlifeEvents`, and `roomTiers` contain zero PII and are publicly readable so guests can browse the website without logging in; only verified admins (`isAdmin()`) may create, update, or delete them.
2. **Reservation PII Isolation**: `reservations` contain guest `fullName` and `phone`. Unauthenticated guests may create a new reservation **only** with `status == 'pending'`, strict field schema, and server timestamps (`request.time`). Only verified admins (`isAdmin()`) may `get`, `list`, `update`, or `delete` reservations.
3. **Verified-Email RBAC & Handover Integrity**: Admin access is strictly tied to `request.auth.token.email_verified == true` matching either the bootstrapped builder email (`maxpablo342@gmail.com`) or an active document in `/adminsByEmail/{request.auth.token.email.lower()}`. Unverified emails are always denied.
4. **Strict Key & Timestamp Enforcement**: Every write requires `incoming().keys().hasAll(...)` and `incoming().keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update, bounded string lengths, and `request.time` server timestamp equality.

## 2. "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Admin Write**: Anonymous client tries to update `venueSettings/main` -> DENIED.
2. **PII Scraping**: Non-admin authenticated or unauthenticated user tries `list` or `get` on `reservations` -> DENIED.
3. **Reservation Status Bypass**: Guest tries to create a reservation directly with `status: 'confirmed'` -> DENIED.
4. **Shadow Field Injection**: Guest creates a reservation with extra `"isAdmin": true` or `"vipBypass": true` field -> DENIED by `hasOnly(...)`.
5. **Privilege Escalation (Self-Admin)**: Non-admin signed-in user tries to write their own email into `/adminsByEmail/{email}` -> DENIED.
6. **Email Spoofing (`email_verified == false`)**: Attacker signs in with unverified email matching an admin -> DENIED by `email_verified == true`.
7. **Timestamp Spoofing**: Client submits `createdAt` or `updatedAt` in the past or future instead of `serverTimestamp()` -> DENIED by `== request.time`.
8. **ID Poisoning**: Client writes to `diningItems/` with a 500-char junk document ID -> DENIED by `isValidId()`.
9. **Resource Exhaustion**: Guest submits a 10KB `notes` string on a reservation -> DENIED by `notes.size() <= 500`.
10. **Unbounded Array Injection**: Admin or attacker submits `highlights` array with 50 items in `roomTiers` -> DENIED by `highlights.size() <= 6`.
11. **Immutable Field Mutation**: Update attempts to change `createdAt` or `referenceCode` on a reservation -> DENIED by `incoming().createdAt == existing().createdAt`.
12. **Type Poisoning**: Client submits `nightlyRateKes: "free"` (string instead of number) -> DENIED by `data.nightlyRateKes is number`.

# Security Specification — refat's web.com

## 1. Data Invariants
1. **Strict Ownership**: Every user-authored item in `/posts`, `/formulas`, `/apps`, and `/websites` MUST carry `authorId == request.auth.uid` on creation, and `authorId` MUST remain immutable on updates.
2. **Verified Email Gate**: All mutations (`create`, `update`, `delete`) require `request.auth != null` and `request.auth.token.email_verified == true`.
3. **Public Read Scope**: Only items with `isPublished == true` are readable by unauthenticated visitors; unpublished drafts are readable only by `isOwner(resource.data.authorId)` or `isAdmin()`.
4. **PII Isolation**: `/users/{userId}` stores `email` and is readable/writable strictly by the owning user (`request.auth.uid == userId`) or `isAdmin()`.
5. **Temporal Integrity**: `createdAt` and `updatedAt` MUST equal `request.time` on `create`, and `createdAt` MUST remain immutable while `updatedAt == request.time` on `update`.
6. **Strict Schema Enforcement**: Every `create` validates exact `keys().hasAll(...)` and `keys().hasOnly(...)` and bounded string lengths; every `update` uses `affectedKeys().hasOnly(...)` and enforces `isValid[Entity](incoming())`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Post Create**: Anonymous user attempts `create /posts/p1`.
2. **Unverified Email Post Create**: Signed-in user with `email_verified: false` attempts `create /posts/p1`.
3. **Identity Spoofing on Formula**: User A sets `authorId: "user_B"` when creating `/formulas/f1`.
4. **Shadow Field Injection**: User adds `"isAdmin": true` or `"featured": true` to `/apps/a1` create payload.
5. **ID Poisoning**: User attempts `create /websites/` with document ID exceeding 128 chars or containing invalid symbols (`../bad$id`).
6. **Resource Exhaustion (1MB String)**: User submits `/posts/p1` with a 50,000-character `content` or 1,000-char `title`.
7. **Timestamp Forgery**: User submits `createdAt` in the past instead of `request.time` on `/posts/p1`.
8. **Immutable Field Mutation**: Author attempts to change `authorId` or `createdAt` during an `update /formulas/f1`.
9. **Cross-User Deletion**: User B attempts to delete User A's `/websites/w1`.
10. **PII Blanket Read**: User B attempts `get /users/user_A` or `list /users`.
11. **Draft Scraping**: Unauthenticated visitor queries `/posts` where `isPublished == false`.
12. **Admin Privilege Escalation**: Non-admin user attempts to write to `/admins/{uid}` or read another user's private profile.

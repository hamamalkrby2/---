# Security Specification for Daily Reflections

This document defines the data invariants, threat model, and explicit payload boundary checks for the `reflections` collection.

## 1. Data Invariants

1. **User Ownership Protection**: Only the authenticated creator can read, write, update, or delete a daily reflection document (`userId == request.auth.uid`).
2. **Immutability of Metadata**: The `createdAt` timestamp, `id`, and original `userId` cannot be modified after document creation.
3. **Temporal Trust**: All creation and update timestamps must reside within server time (`request.time`).
4. **Input Boundary Enforcement**: Each entry field is subject to strict size boundaries to prevent denial-of-wallet payload attacks.

## 2. Threat Model & "Dirty Dozen" Payloads

Here are 12 specific payloads representing spoof or malicious write requests, all of which will result in `PERMISSION_DENIED` under the ruleset:

1. **Spoofed User ID (Write Hijack)**: Creating a reflection with `userId` of an innocent user.
   ```json
   { "id": "ref1", "userId": "victim_uid", "dateStr": "2026-06-12", "verseId": "v1", "lessonTitle": "صبر أيوب", "reflectionText": "...", "gratitudeText": "...", "mood": "سكينة" }
   ```
2. **Immortality Bypass**: Attempting to alter `createdAt` on update.
   ```json
   { "id": "ref1", "userId": "my_uid", "createdAt": "fake_time" }
   ```
3. **Ghost Fields Injection**: Injecting fields like `isAdmin: true` during update.
   ```json
   { "id": "ref1", "userId": "my_uid", "isAdmin": true }
   ```
4. **Malformed Document ID**: Document ID path variable injected with very large strings to poison the path.
5. **Malicious Giant Payloads**: Large strings inserted into `reflectionText` (>10KB).
6. **No-auth Read Attempt**: Accessing a reflection document without a signed-in token.
7. **Client-side Timestamp spoofing**: Submitting custom `createdAt` date instead of server timestamp.
8. **Owner Spoofing during Delete**: Attempting to delete another user's reflection document.
9. **No-auth Write Attempt**: Creating documents path without being authenticated.
10. **State/Mood Poisoning**: Submitting long string (>100 chars) for `mood` state.
11. **Malicious Sibling Query List**: Fetching all user reflections by using blanket list queries without passing appropriate where boundary check.
12. **Double Edit (Immutable Change)**: Rewriting `verseId` after creation to falsify historical references.

## 3. Rules Implementation
Rules are implemented in `firestore.rules` under strict ABAC guidelines.

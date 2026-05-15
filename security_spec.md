# Security Specification - PaperMind AI

## 1. Data Invariants
- A `researchPaper` must belong to a valid user.
- A `chatMessage` must belong to a valid user and a valid `researchPaper`.
- Only the owner of a paper can read or write its analysis/chats.
- Users can only read/edit their own profiles.

## 2. The "Dirty Dozen" Payloads (Anti-Patterns)
1. **Paper Hijack**: User B tries to read User A's `researchPaper`.
2. **Identity Spoof**: User A tries to create a `user` document for User B's UID.
3. **Ghost Paper**: Creating a `researchPaper` without a valid `userId` matching the auth token.
4. **Chat Poisoning**: Injecting 1MB of text into a chat message.
5. **Orphaned Chat**: Creating a chat message for a paper that doesn't exist.
6. **Immutable Tampering**: Changing the `userId` of an existing paper.
7. **System Spoof**: Attempting to edit AI-generated fields like `summary` after they are set.
8. **PII Leak**: A non-admin user trying to list all users in the system.
9. **Bulk Scrape**: Unauthorized list query of the entire `researchPapers` collection.
10. **Shadow Key**: Adding extra fields to a `user` document (e.g. `isAdmin: true`).
11. **Time Warp**: Providing a client-side timestamp for `uploadedAt`.
12. **ID Injection**: Using a 10KB string as a `paperId`.

## 3. Test Runner
(Standard `firestore.rules.test.ts` logic mentioned in phase 0)

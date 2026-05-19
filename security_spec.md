# Security Specification - SpeakWithSteve

## Data Invariants
1. A user profile must belong to the authenticated user (`uid` matches `request.auth.uid`).
2. XP must be a non-negative number.
3. Mission scores must be stored as a map of mission IDs to their respective scores.
4. Chat messages must be linked to a valid user and mission.
5. `lastActive` must be updated on every profile write.

## The "Dirty Dozen" Payloads (Deny Table)
| Payload Description | Target Collection | Error Expected |
|--------------------|-------------------|----------------|
| Set `uid` to another user's ID | `/users/user1` | PERMISSION_DENIED |
| Set `xp` to a negative number | `/users/user1` | PERMISSION_DENIED |
| Update `uid` on an existing user | `/users/user1` | PERMISSION_DENIED |
| Add a "ghost field" `isAdmin: true` | `/users/user1` | PERMISSION_DENIED |
| Write to `/users/user1` without auth | `/users/user1` | PERMISSION_DENIED |
| Update only `xp` without updating `lastActive` | `/users/user1` | PERMISSION_DENIED |
| Create a chat message with a role of "system" | `/users/user1/chats/chat1` | PERMISSION_DENIED |
| Update a message after creation | `/users/user1/chats/chat1` | PERMISSION_DENIED |
| Inject 1.5KB string as `userId` | `/users/{hugeId}` | PERMISSION_DENIED |
| Update `missionScores` as a list instead of map | `/users/user1` | PERMISSION_DENIED |
| Update `xp` by skipping the `isValidUser` helper | `/users/user1` | PERMISSION_DENIED |
| Read another user's profile | `/users/user2` | PERMISSION_DENIED |

## Conflict Report
| Risk Factor | Evaluation |
|-------------|------------|
| Identity Spoofing | Blocked by `data.uid == request.auth.uid` and path variable checks. |
| State Shortcutting | Blocked by `affectedKeys().hasOnly()` ensuring specific transition actions. |
| Resource Poisoning | Blocked by `isValidId()` and `.size()` constraints on strings. |
| PII Blanket Leak | Blocked by strict `isOwner()` read rules on user profiles. |

# Phase 5: The Living Archive - Implementation Plan

## Goal Description
Transform "The Trail" from a static, read-only map into a collaborative, evolving memory system. This involves setting up the entire Supabase backend (DB, Auth, Storage) and implementing "Living Memory" mechanics (aging, reactions, threads).

## User Review Required
> [!IMPORTANT]
> **Supabase Credentials**: I cannot proceed with actual database connections without `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

> [!WARNING]
> **Database Reset**: Since this is the first DB implementation, we will be creating schemas from scratch. Existing mock data will need to be migrated via a seed script.

## Proposed Changes

### 1. Database Schema
We will create the following tables in Supabase:

- **`profiles`**: User profiles (id, full_name, avatar_url, role).
- **`trips`**: Trip metadata (id, slug, title, dates).
- **`memories`**: Core logic (id, trip_id, author_id, content, date, `last_interaction_at`, `visibility_score`).
- **`memory_replies`**: Threaded responses (id, memory_id, author_id, content).
- **`reactions`**: Emojis (id, memory_id, author_id, type).

### 2. Infrastructure Setup
#### [NEW] [utils/supabase/client.ts](file:///Users/kagaya/Desktop/The%20Trail/utils/supabase/client.ts)
- Singleton Supabase client.
#### [NEW] [utils/supabase/server.ts](file:///Users/kagaya/Desktop/The%20Trail/utils/supabase/server.ts)
- Server-side client using cookies for Next.js actions.
#### [NEW] [hooks/useAuth.tsx](file:///Users/kagaya/Desktop/The%20Trail/hooks/useAuth.tsx)
- React hook to expose session and user roles.

### 3. Feature Implementation

#### Memory Evolution (Aging System)
- **Logic**: Calculate opacity dynamically: `opacity = f(current_date - last_interaction_at)`.
- **Trigger**: Any reaction or reply bumps `last_interaction_at` to `now()`.

#### Person-First View
- **Route**: [app/people/[username]/page.tsx](file:///Users/kagaya/Desktop/The%20Trail/app/people/[username]/page.tsx)
- **Logic**: Query `memories` where `author_id == user.id` OR `tagged_users` contains `user.id`.

#### "Back Then" Temporal Mode
- **Component**: DateScrubber.tsx.
- **Logic**: Global context state `filterDate`. Filter all DB queries with `created_at <= filterDate`.

### 4. UI Components Update
#### [MODIFY] [components/ui/info-panel.tsx](file:///Users/kagaya/Desktop/The%20Trail/components/ui/info-panel.tsx)
- Integrate `MemoryCard` which supports reactions/replies.
#### [NEW] [components/memories/MemoryCard.tsx](file:///Users/kagaya/Desktop/The%20Trail/components/memories/MemoryCard.tsx)
- Render memory content.
- Render stacked "perspectives" (replies).
- Reaction buttons.

## Verification Plan

### Manual Verification
1. **Auth**: Sign in/out. Verify role enforcement.
2. **Evolution**: Post a memory. Verify it's "fresh". Inspect DB to manually backdate `last_interaction_at` and verify UI fade. React to it and verify "resurface".
3. **Collaboration**: Create memory as User A. Reply as User B. Verify threaded display.
4. **Temporal**: Set scrubber to yesterday. Create memory today. Verify memory disappears.

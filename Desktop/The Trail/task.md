# Phase 5: The Living Archive

**Objective**: Transform the static map into a collaborative, evolving memory system with Supabase backend, role-based access, and "living" memory mechanics.

## 1. Infrastructure & Database (Supabase)
- [ ] **Setup Project**: Configure Supabase client (Auth, DB) in Next.js.
- [ ] **Schema Design**:
    - [ ] `profiles` (users with roles: keeper, contributor, reader)
    - [ ] `trips` (metadata)
    - [ ] `memories` (core content + aging metadata)
    - [ ] `memory_replies` (threaded perspectives)
    - [ ] `reactions` (emoji interactions)
- [ ] **Security**: Implement RLS policies for all tables.
- [ ] **Migration**: Seed database with existing mock data (Delhi, Chandigarh, Kasauli).

## 2. Authentication & Roles
- [ ] **Auth UI**: Login component (Google/Magic Link).
- [ ] **Context**: `useAuth` hook exposing user role.
- [ ] **Permissions**: Enforce "Friend/Contributor" vs "Viewer" logic in UI.

## 3. Memory Evolution System
- [ ] **Logic**: Implement "aging" opacity algorithm based on `last_interaction` timestamp.
- [ ] **UI Update**: Modify `InfoPanel` / Memory Card to show reactions and replies.
- [ ] **Interaction**: Add "react" and "reply" actions.

## 4. Navigation & Views
- [ ] **Person View**: Create `/people/[username]` page showing shared history.
- [ ] **Temporal Mode**: Implement "Back Then" date scrubber (filtering future data).

## 5. Polish
- [ ] **Animations**: Fade-in effects for memories.
- [ ] **Verification**: Test roles, aging, and filtering.

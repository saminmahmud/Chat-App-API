# Chat App — Project Roadmap

> **Last updated:** 2026-10-19
> **Repo:** Django + Channels backend for a real-time chat application
> **Current milestone:** Backend core is built and tested — but it has **critical security gaps** and **no frontend**. Fix the former, then build the latter.

---

## Table of Contents

1. [Where You Should Start](#where-you-should-start)
2. [Current State of the Project](#current-state-of-the-project)
3. [Phase 0 — Fix the Blockers (do this first)](#phase-0--fix-the-blockers-do-this-first)
4. [Phase 1 — Close the Backend Gaps](#phase-1--close-the-backend-gaps)
5. [Phase 2 — Build the Frontend](#phase-2--build-the-frontend)
6. [Phase 3 — Production Hardening](#phase-3--production-hardening)
7. [Architecture Reference](#architecture-reference)
8. [API Reference](#api-reference)
9. [Real-time Event Reference](#real-time-event-reference)
10. [Testing Strategy](#testing-strategy)
11. [Definition of Done](#definition-of-done)

---

## Where You Should Start

**Start here, in this order:**

### Step 1 — Get the project running locally (30 min)

You currently have no running Postgres or Redis (Docker Desktop is not started), so `manage.py test` and `manage.py runserver` both fail. Bring the stack up:

```bash
# Start Docker Desktop first (Windows), then:
docker compose up -d

# Verify services are healthy
docker compose ps

# Apply migrations
uv run manage.py migrate

# Seed a superuser
uv run manage.py createsuperuser

# Run the server
uv run uvicorn config.asgi:application --host 0.0.0.0 --port 8000 --reload
```

Confirm it works:
- API docs → http://localhost:8000/api/schema/swagger-ui/
- Admin → http://localhost:8000/admin/

> **Tip:** `uvicorn config.asgi:application` (not `manage.py runserver`) is required — the WebSocket layer needs the ASGI server. See [docker-compose.yml](docker-compose.yml) for the exact command the project uses.

### Step 2 — Fix the security holes (Phase 0) — *the real priority*

The app currently lets **any authenticated user read every private conversation and every message in the system**, and **promote themselves to group admin**. These are verified, reproducible bugs — details and fixes in [Phase 0](#phase-0--fix-the-blockers-do-this-first). Do not deploy this app before fixing them.

### Step 3 — Then build the frontend

There is **no frontend in this repository at all**. The backend is ~80% done; the user-facing product is ~0% done. [Phase 2](#phase-2--build-the-frontend) has the breakdown.

**If you only have one day:** fix the two queryset-scoping bugs and the `role` escalation in Phase 0. They are small changes that close the worst holes.

---

## Current State of the Project

### ✅ What is complete and working

| Area | Status | Location |
|---|---|---|
| Custom user model (auto-username, email unique, profile, bio, avatar, `last_seen`) | Done | [apps/accounts/models.py](apps/accounts/models.py) |
| Registration with mandatory email verification | Done | [apps/accounts/serializers.py](apps/accounts/serializers.py) |
| Login by **email or username** (single `login` field) | Done | [CustomLoginSerializer](apps/accounts/serializers.py) |
| JWT in httpOnly cookies (access + refresh) | Done | [config/settings.py](config/settings.py) |
| Password change / reset via `dj-rest-auth` | Done | [config/urls.py](config/urls.py) |
| `IsEmailVerified` permission gate on all chat endpoints | Done | [apps/accounts/permissions.py](apps/accounts/permissions.py) |
| Friend request send / accept / cancel + re-send after cancel | Done | [apps/accounts/views.py](apps/accounts/views.py) |
| Accepting a friend request auto-creates a private conversation | Done | [apps/accounts/views.py:69](apps/accounts/views.py#L69) |
| Private + group conversation creation with validation | Done | [ConversationCreateSerializer](apps/conversations/serializers.py) |
| Participant roles (member / admin), leave, remove, admin transfer on leave | Done | [apps/conversations/views.py](apps/conversations/views.py) |
| Messages: text/image/video/file types, replies, edit, soft-delete flag | Done | [apps/messaging/models.py](apps/messaging/models.py) |
| Emoji reactions (unique per user/emoji) | Done | [apps/messaging/models.py](apps/messaging/models.py) |
| File attachments + thumbnail generation | Done (but broken — see Phase 0) | [apps/messaging/models.py](apps/messaging/models.py) |
| `last_message` denormalised on conversation | Done | [apps/conversations/models.py](apps/conversations/models.py) |
| WebSocket auth via JWT cookie middleware | Done | [apps/realtime/middleware.py](apps/realtime/middleware.py) |
| Event broadcasting service (conversation + user groups) | Done | [apps/realtime/services.py](apps/realtime/services.py) |
| OpenAPI schema / Swagger / Redoc | Done | [config/urls.py](config/urls.py) |
| Docker (web + postgres + redis) | Done | [docker-compose.yml](docker-compose.yml) |
| CI: Postgres + Redis, migrate, test, auto-push Docker image on `main` | Done | [.github/workflows/](.github/workflows/) |
| 30 backend tests, all passing | Done | `apps/*/tests/` |

### ❌ What is missing or broken

| Gap | Impact | Phase |
|---|---|---|
| **No queryset scoping** — any user can list/read all conversations, messages, participants | **Critical** — private data leak | 0 |
| **`ParticipantUpdateSerializer` allows `role` write** — any user can self-promote to admin | **Critical** — privilege escalation | 0 |
| `Image.ANTIALIAS` removed in Pillow 10+; project pins Pillow 12.3 | **High** — every image upload crashes | 0 |
| WebSocket `receive_json` is a no-op — no client→server events work at all | **High** — realtime is one-way | 1 |
| `ConversationConsumer` not registered in routing, and calls `RealtimeService.join_conversation()` with the wrong signature | **High** — conversation groups never used | 1 |
| `broadcast_conversation` sends to *user* groups, not the *conversation* group | Medium — group fan-out design gap | 1 |
| `Participant.left_at` never set (leave hard-deletes the row) | Medium — model/behavior mismatch | 1 |
| `last_read_message` never updated → `unread_count` is always the total message count | Medium — unread badges are wrong | 1 |
| No pagination anywhere (message history loads in one response) | Medium — breaks at scale | 1 |
| No message search | Medium | 1 |
| `Message.reply_to` uses `on_delete=CASCADE` — deleting a replied-to message deletes the replies | Medium — data loss | 1 |
| Friend request list shows only *received* requests — no "sent" or "friends" list | Medium — no friend list UI possible | 1 |
| `unread_count` runs a COUNT query per conversation (N+1) | Low | 1 |
| No frontend of any kind | **High** — no product | 2 |
| No rate limiting on any endpoint | Medium | 3 |
| No `retail`/production server config, no logging, no monitoring | Medium | 3 |

---

## Phase 0 — Fix the Blockers (do this first)

### 🔴 0.1 Scope every queryset to the requesting user

**Problem:** `ConversationViewSet`, `ParticipantViewSet`, and `MessageViewSet` all use an unscoped `queryset = Model.objects...` with no `get_queryset()` override. DRF returns **every row in the table** to any authenticated user.

**Verified impact** — a user with no relationship to a private conversation can currently call:
- `GET /api/conversations/` → sees the private conversation and its participants
- `GET /api/messages/` → reads the message body
- `GET /api/participants/` → sees all participants of all conversations

**Fix** — add a `get_queryset()` to each viewset:

```python
# apps/conversations/views.py — ConversationViewSet
def get_queryset(self):
    return (
        Conversation.objects
        .filter(participants__user=self.request.user, participants__left_at__isnull=True)
        .select_related('created_by', 'last_message', 'last_message__sender')
        .prefetch_related('participants__user')
        .distinct()
    )
```

```python
# apps/messaging/views.py — MessageViewSet
def get_queryset(self):
    return (
        Message.objects
        .filter(conversation__participants__user=self.request.user,
                conversation__participants__left_at__isnull=True)
        .select_related('conversation', 'sender', 'reply_to')
        .prefetch_related('attachments', 'reactions')
        .distinct()
    )
```

```python
# apps/conversations/views.py — ParticipantViewSet
def get_queryset(self):
    return (
        Participant.objects
        .filter(conversation__participants__user=self.request.user)
        .select_related('user', 'conversation')
        .prefetch_related('conversation__participants__user')
        .distinct()
    )
```

> **Watch out:** `distinct()` + `select_related` on a `JOIN` can silently return duplicates in Postgres. Verify counts in tests, not just status codes.

### 🔴 0.2 Stop the role self-promotion

**Problem:** [ParticipantUpdateSerializer](apps/conversations/serializers.py) exposes `role` as a writable field, and `ParticipantViewSet` has no admin check on `update`/`partial_update`. Any authenticated user can:

```
PATCH /api/participants/{id}/   {"role": "admin"}   → 200 OK
```

**Verified:** the target participant's role becomes `admin` — even for a conversation the caller has nothing to do with.

**Fix** — restrict which fields a non-admin may change, and require admin for role changes:

```python
class ParticipantUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Participant
        fields = ("id", "role", "nickname", "last_read_message", "left_at")
        read_only_fields = ("id", "role", "left_at")   # role is no longer self-assignable
```

Then handle role changes in the viewset where you can check admin status, and add a dedicated `is_admin` check for `update`/`partial_update` in [ParticipantViewSet](apps/conversations/views.py).

### 🔴 0.3 Fix the Pillow crash on image upload

**Problem:** [MessageAttachment.save()](apps/messaging/models.py) uses `Image.ANTIALIAS`, which was **removed in Pillow 10**. The project pins `pillow>=12.3.0`, so every image attachment raises `AttributeError`.

**Fix:**
```python
img.thumbnail((300, 300), Image.Resampling.LANCZOS)
```

While you are in this method, also add `self.file.seek(0)` after `Image.open(self.file)` — Pillow advances the file pointer, and Django then saves the file from a non-zero offset, producing a corrupted upload.

### 🟠 0.4 Add a permanent test settings module

Right now the test suite **requires Docker** (Postgres + Redis) to run, because `config/settings.py` hardcodes the Postgres URL and the Redis channel layer. CI handles this, but local development on Windows is painful.

Add `config/test_settings.py` to the repo:

```python
from .settings import *  # noqa: F401,F403

DATABASES = {
    "default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}
}
CHANNEL_LAYERS = {
    "default": {"BACKEND": "channels.layers.InMemoryChannelLayer"}
}
CACHES = {
    "default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache"}
}
EMAIL_BACKEND = "django.core.mail.backends.locmem.EmailBackend"
PASSWORD_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]
SECRET_KEY = "test-secret-key-not-for-production"
```

Then run locally with:
```bash
DJANGO_SETTINGS_MODULE=config.test_settings uv run manage.py test
```

### ✅ 0.5 Already fixed during this review

These were blocking the app from booting at all and are **now fixed** in your working tree:

| Bug | Fix |
|---|---|
| **Circular import** — `realtime.services` → `conversations.serializers` → `messaging.serializers` → `realtime.services` meant `manage.py check`, `manage.py test`, and the server **all failed with `ImportError`** | Removed the unused `RealtimeService` / `Event` imports from [apps/conversations/serializers.py](apps/conversations/serializers.py); made the `RealtimeService` import in [apps/messaging/serializers.py](apps/messaging/serializers.py) lazy (inside the function) |
| `NameError: name 'transaction' is not defined` in the friend-request accept action | Added `from django.db import transaction` to [apps/accounts/views.py](apps/accounts/views.py) |
| `TypeError: broadcast_conversation() missing 1 required positional argument: 'event'` | Added `MESSAGE_CREATED` / `MESSAGE_UPDATED` / `MESSAGE_DELETED` to [apps/realtime/events.py](apps/realtime/events.py) and passed `Event.MESSAGE_CREATED` at the call site |

**Verified after the fixes:** `manage.py check` passes, and all **30 tests pass**.

---

## Phase 1 — Close the Backend Gaps

### 1.1 Make the WebSocket layer two-way

Right now [RealtimeConsumer.receive_json](apps/realtime/consumers.py) is `pass` — the client can connect and receive, but every outbound command is ignored. The dispatch logic was commented out at the bottom of the file.

**Task:**
1. Restore the `receive_json` dispatch in [apps/realtime/consumers.py](apps/realtime/consumers.py) using the `Event` constants.
2. Implement the empty stubs in [apps/realtime/services.py](apps/realtime/services.py): `typing`, `stop_typing`, `mark_read`.
3. Fix the `ConversationConsumer` signature mismatch — it calls `RealtimeService.join_conversation(self, self.conversation_id)` but the method expects `(consumer, content)` where `content` is a dict with a `conversation_id` key.
4. Register `ConversationConsumer` in [apps/realtime/routing.py](apps/realtime/routing.py) (currently only `ws/` is routed) and give it a real URL pattern such as `ws/conversations/<int:conversation_id>/`.
5. Decide the group topology. `broadcast_conversation` currently sends to each participant's **user group**; `join_conversation` adds to a **conversation group**. Pick one model and make them consistent — recommended: keep per-user groups for global events (friend requests) and conversation groups for message traffic.

### 1.2 Implement read receipts and unread counts

`Participant.last_read_message` exists but nothing ever writes to it, so `unread_count` in [ConversationListSerializer](apps/conversations/serializers.py) always returns the total message count.

- Add a `mark_read` endpoint (`POST /api/participants/{id}/mark-read/` or a dedicated action).
- Update `last_read_message` when a user opens a conversation.
- Wire it to the `mark_read` WebSocket event for live unread badges.
- **Fix the N+1:** `unread_count` runs a `COUNT` per conversation. Either annotate the queryset with a `Subquery`/`Count` filter, or cache it per conversation in a single pass.

### 1.3 Make `left_at` real

`Participant.left_at` is defined but the `leave` action **hard-deletes** the row, so the field is always `NULL` and history is lost. Pick one:
- **Soft leave (recommended):** set `left_at`, keep the row, filter on `left_at__isnull=True` everywhere. You already write `left_at__isnull=True` in several querysets — the code half expects soft leave.
- **Hard leave:** delete the field and remove the `left_at__isnull=True` filters.

### 1.4 Pagination, search, and filtering

`DEFAULT_FILTER_BACKENDS` is set to `DjangoFilterBackend` in settings but **no viewset defines any filters**. Add:

- **Pagination** on `MessageViewSet`, `ConversationViewSet`, `ParticipantViewSet` — use cursor pagination for messages (infinite scroll needs stable ordering by `created_at`).
- **Filters:** `?conversation=<id>`, `?search=<text>`, `?sender=<id>`, `?since=<iso>`.
- **Search** endpoint: `GET /api/messages/search/?q=hello` scoped to the caller's conversations.

### 1.5 Friend list & sent-requests endpoints

`FriendRequestViewSet.get_queryset` returns only requests **received** by the caller. You need:

- `GET /api/friend-requests/?status=accepted` → the caller's **friend list**
- `GET /api/friend-requests/sent/` → requests the caller **sent**
- `GET /api/accounts/users/?search=alice` → user search to find people to add

Add a `Friendship` model or derive friendship from accepted `FriendRequest` rows (a `Q(sender=user) | Q(receiver=user)` filter).

### 1.6 Model cleanups

- `Message.reply_to` → `on_delete=models.SET_NULL` so deleting a message does not cascade-delete its replies.
- `Message.is_deleted` is a flag but `DELETE` actually removes the row. Implement soft delete (set the flag, blank the content) to match the model's intent.
- `MessageAttachment.save()` — the thumbnail filename embeds the original name; sanitise it.

---

## Phase 2 — Build the Frontend

There is **no frontend in this repo**. This is the largest remaining chunk of work. Recommended stack: **React + TypeScript + Vite + Redux Toolkit**, in a `frontend/` directory.

### Week 1 — Auth UI
- [ ] Login page (`login` + `password`; the backend accepts email *or* username)
- [ ] Registration page + "check your email" screen
- [ ] Password change / reset flow
- [ ] Protected routes (redirect to `/login` when the `access` cookie is missing/expired)
- [ ] Token refresh interceptor (the `refresh` cookie is httpOnly — you cannot read it in JS; call `/api/auth/token/refresh/` and let the cookie rotate)
- [ ] Profile page — view/edit bio, upload avatar

### Week 2 — Friends
- [ ] User search + "add friend" button
- [ ] Friend request list (incoming / outgoing tabs)
- [ ] Accept / cancel actions
- [ ] Live toast on incoming friend request (WebSocket `friend_request_created`)
- [ ] Friend list screen

### Week 3 — Conversations
- [ ] Conversation list with last message preview + unread badge
- [ ] Start a private chat (only with friends) / create a group
- [ ] Group creation: name, image, member picker
- [ ] Group settings: add/remove member, change role, update group name/image, leave
- [ ] Live conversation list updates (`conversation_created`)

### Week 4 — Messaging
- [ ] Message thread view with bubbles (sent vs. received), avatars, timestamps
- [ ] Send text messages
- [ ] Infinite scroll for history (cursor pagination from 1.4)
- [ ] Scroll-to-bottom on new message; "jump to latest" button
- [ ] Live incoming messages (`message_created`)
- [ ] Typing indicator (needs 1.1 + 1.2)

### Week 5 — Rich messages
- [ ] File/image upload with preview and drag-and-drop
- [ ] Image lightbox
- [ ] Emoji reaction picker (tapping a reaction toggles it)
- [ ] Reply / quote UI
- [ ] Edit and delete messages
- [ ] Read receipts ("seen" ticks)

### Week 6 — Polish
- [ ] Responsive layout (mobile drawer for the conversation list)
- [ ] Loading skeletons, empty states, error boundaries
- [ ] Toast notifications, optimistic UI
- [ ] Keyboard shortcuts (Enter to send, Esc to close, ↑ to edit last message)

### Frontend notes
- The backend uses **httpOnly cookies** for JWT — you cannot read the token in JS. Rely on `withCredentials: true` (or a Vite proxy so cookies are same-origin).
- The WebSocket must send the `access` cookie too. The middleware reads the `access` cookie — with a Vite proxy on the same origin, cookies just work. Cross-origin requires `SameSite=None; Secure` and a CORS setup for WS.
- The Vite dev proxy is the simplest path: proxy both `/api` **and** `/ws` (with `ws: true`) to `localhost:8000`.

---

## Phase 3 — Production Hardening

### Security
- [ ] Rate limiting on login, registration, message send, and friend-request endpoints (DRF `throttle_classes`)
- [ ] Input length limits on `Message.content` and `Conversation.name` (currently unbounded `TextField`)
- [ ] Validate uploaded file types and cap upload size
- [ ] Rotate `SECRET_KEY`; keep it out of git (it is currently committed in `.env` — see below)
- [ ] Tighten `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS`, `CORS_ALLOWED_ORIGINS` per environment
- [ ] Enable security headers (HSTS, `X-Frame-Options`, CSP) — `XFrameOptionsMiddleware` is present; the rest is not
- [ ] Add `SECURE_PROXY_SSL_HEADER` behind the load balancer

### ⚠️ Immediate hygiene issue
[.env](.env) is **committed to git** and contains a real Gmail address, its app password, `SECRET_KEY`, and DB credentials. `.gitignore` does not exclude it.

1. Remove `.env` from git tracking: `git rm --cached .env`
2. Add `.env` to `.gitignore` (verify it is there already)
3. **Rotate** the Gmail app password, the `SECRET_KEY`, and the Postgres password — they are in git history
4. Use `git filter-repo` / BFG to purge them from history if this repo is or will be public

### Performance
- [ ] `CONN_MAX_AGE` on the Postgres connection
- [ ] Redis caching for conversation lists and user profiles
- [ ] Load test with 100+ concurrent WebSocket clients (`locust` or `k6`)
- [ ] Add `CompositeIndex` on `Participant(user, conversation)` and `Message(conversation, created_at)`

### Operations
- [ ] Structured logging (structlog or `django-structlog`) with request IDs
- [ ] Error tracking (Sentry)
- [ ] Health/readiness endpoints for the orchestrator
- [ ] Gunicorn + Uvicorn worker config, or move to `daphne`/`uvicorn` behind Nginx
- [ ] Database backup + restore runbook
- [ ] Upgrade `SIMPLE_JWT` access token lifetime — 7 days in [config/settings.py](config/settings.py) is long; 15–60 min with refresh is the norm

### Documentation
- [ ] Replace the placeholder [README.md](README.md) with real setup instructions
- [ ] Generate and publish the OpenAPI spec (`/api/schema/`)
- [ ] Document the WebSocket protocol (event names + payload shapes)

---

## Architecture Reference

```
config/
  settings.py       # Django settings, DRF, JWT, Channels, allauth
  urls.py           # HTTP routing + schema routes
  asgi.py           # ProtocolTypeRouter: http → Django, websocket → Channels

apps/
  accounts/         # User, FriendRequest, auth views, permissions
  conversations/    # Conversation, Participant
  messaging/        # Message, MessageAttachment, MessageReaction
  realtime/         # Consumers, events, services, middleware, routing
tests/
  base.py           # BaseTestCase.create_user() — creates a *verified* user
```

### Data model relationships

```
CustomUser ──┬──< Participant >── Conversation ──< Message ──< MessageAttachment
             │         │                                      │
             │         └── last_read_message (→ Message)      └──< MessageReaction
             │
             └──< Message (sender)
             └──< FriendRequest (sender / receiver)
```

### Key implementation patterns to be aware of

| Pattern | Where | Note |
|---|---|---|
| Lazy import to break cycles | [apps/messaging/serializers.py](apps/messaging/serializers.py) | `RealtimeService` imported inside `create()` — keep it that way |
| `transaction.on_commit` for broadcasts | [apps/conversations/views.py](apps/conversations/views.py) | Events fire only after the DB commit — good, keep this |
| `sync_to_async` / `database_sync_to_async` in consumers | [apps/realtime/services.py](apps/realtime/services.py) | Never touch the ORM directly in async context |
| `async_to_sync(channel_layer.group_send)` | [apps/realtime/services.py](apps/realtime/services.py) | Calling async from sync context — careful inside async functions |
| `IsEmailVerified` permission | [apps/accounts/permissions.py](apps/accounts/permissions.py) | Gates every chat endpoint — new endpoints should include it |

---

## API Reference

Base URL: `http://localhost:8000`

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/auth/registration/` | Register (triggers verification email) |
| `POST` | `/api/auth/login/` | Login — body is `{login, password}` where `login` is email **or** username |
| `POST` | `/api/auth/logout/` | Logout |
| `POST` | `/api/auth/token/refresh/` | Refresh the access token |
| `POST` | `/api/auth/password/change/` | Change password |
| `POST` | `/api/auth/password/reset/` | Request a reset email |
| `GET/PATCH` | `/api/auth/user/` | Current user profile |
| `GET/POST` | `/api/friend-requests/` | List received / send a request |
| `POST` | `/api/friend-requests/{id}/accept/` | Accept (auto-creates a private conversation) |
| `POST` | `/api/friend-requests/{id}/cancel/` | Cancel |
| `GET/POST` | `/api/conversations/` | List / create |
| `GET/PATCH/DELETE` | `/api/conversations/{id}/` | Detail / update / delete |
| `GET/POST` | `/api/participants/` | List / add (admin only) |
| `PATCH` | `/api/participants/{id}/` | Update role / nickname |
| `POST` | `/api/participants/{id}/leave/` | Leave the conversation |
| `POST` | `/api/participants/{id}/remove/` | Remove a member (admin only) |
| `GET/POST` | `/api/messages/` | List / send |
| `PATCH/DELETE` | `/api/messages/{id}/` | Edit / delete |
| `GET/POST` | `/api/reactions/` | List / add a reaction |
| `GET` | `/api/schema/` | OpenAPI schema |
| `GET` | `/api/schema/swagger-ui/` | Swagger UI |
| `WS` | `/ws/` | WebSocket endpoint |

---

## Real-time Event Reference

### Group naming
- `user_{user_id}` — per-user events (friend requests, personal conversation updates)
- `conversation_{conversation_id}` — per-conversation events (messages, typing)

### Outbound events (server → client)

| Event | Payload | Status |
|---|---|---|
| `friend_request_created` | FriendRequest serializer data | ✅ wired |
| `friend_request_accepted` | FriendRequest serializer data | ✅ wired |
| `friend_request_cancelled` | FriendRequest serializer data | ✅ wired |
| `conversation_created` | ConversationList serializer data | ✅ wired |
| `conversation_updated` | — | ⬜ |
| `conversation_participant_added` | — | ✅ wired |
| `conversation_participant_removed` | — | ✅ wired |
| `conversation_participant_left` | — | ✅ wired |
| `message_created` | — | ⚠️ wired, payload not sent |
| `message_updated` / `message_deleted` | — | ⬜ |
| `typing_started` / `typing_stopped` | — | ⬜ (stubs exist) |
| `message_seen` | — | ⬜ (stub exists) |
| `reaction_added` | — | ⬜ |
| `user_online` / `user_offline` | — | ⬜ |

> **Design note:** `broadcast_conversation` currently sends a *ConversationList* payload to every participant's **user group**. For `message_created` you will want a *Message* payload to the **conversation group**. Splitting these two paths is the main architectural work in Phase 1.1.

---

## Testing Strategy

### Current coverage
30 tests across 5 files, all passing. The pattern is consistent and good — follow it for new work.

| File | Covers |
|---|---|
| [apps/accounts/tests/test_registration.py](apps/accounts/tests/test_registration.py) | Register, duplicate email, weak password, verification email sent |
| [apps/accounts/tests/test_login.py](apps/accounts/tests/test_login.py) | Login by email, by username, response shape |
| [apps/accounts/tests/test_change_password.py](apps/accounts/tests/test_change_password.py) | Password change |
| [apps/accounts/tests/test_user_profile.py](apps/accounts/tests/test_user_profile.py) | Auto-username, immutable username, avatar upload |
| [apps/accounts/tests/test_friend_request.py](apps/accounts/tests/test_friend_request.py) | Send, accept, cancel, re-send, non-receiver blocked |
| [apps/conversations/tests/test_conversations.py](apps/conversations/tests/test_conversations.py) | Add participant, admin check, uniqueness, make admin, leave, remove, friend-gate, duplicate private |
| [apps/messaging/tests/test_messaging.py](apps/messaging/tests/test_messaging.py) | Send message, react, reply, `last_message` update |

### Conventions
- `tests/base.py` provides `create_user(..., verified=True)` which also creates a verified `EmailAddress` — this is what makes `IsEmailVerified` pass.
- Tests use `self.client.force_authenticate(user=...)` to bypass JWT.
- `BaseTestCase` extends `django.test.TestCase`; test classes also extend `rest_framework.test.APITestCase`.

### What to add
- [ ] **Authorization tests** — a non-participant cannot read a conversation, cannot message into it, cannot change a role (these are the Phase 0 fixes; write the test first)
- [ ] **WebSocket tests** using `channels.testing.WebsocketCommunicator` — connect, auth, join, receive broadcast
- [ ] **Pagination tests** — assert page sizes and cursor behaviour
- [ ] **Upload tests** — image attachment creates a thumbnail without crashing (this will fail today → catches the Pillow bug)
- [ ] **Frontend tests** — Vitest for units, Playwright for end-to-end

### Running tests
```bash
# With Docker (matches CI)
docker compose up -d
uv run manage.py test

# Without Docker (after adding config/test_settings.py in 0.4)
DJANGO_SETTINGS_MODULE=config.test_settings uv run manage.py test
```

---

## Definition of Done

**Backend**
- [ ] No endpoint returns data the caller is not authorised to see
- [ ] No user can change their own role
- [ ] Every image upload succeeds and produces a thumbnail
- [ ] WebSocket handles the full event set in both directions
- [ ] Message and conversation lists are paginated
- [ ] Unread counts are accurate and cheap
- [ ] Test coverage ≥ 85% on `apps/`
- [ ] `.env` removed from git; all secrets rotated

**Frontend**
- [ ] A user can register → verify → log in → find a friend → send a request → get accepted → chat in real time
- [ ] Two browser windows exchange messages with no refresh
- [ ] Typing indicator, unread badge, and read receipts all work
- [ ] Responsive down to 375px wide
- [ ] Keyboard accessible; passes axe/Lighthouse accessibility checks

**Operations**
- [ ] CI runs lint + tests + build on every push and blocks merge on failure
- [ ] Docker image builds and runs in a production-like environment
- [ ] Logging, error tracking, and health checks in place
- [ ] Backup and restore verified at least once
- [ ] README documents setup, deployment, and the WebSocket protocol

---

## Suggested Working Order

| # | Task | Estimate |
|---|---|---|
| 1 | Get Docker up, run the app and the tests | 0.5 day |
| 2 | **Phase 0** — scope the querysets, block role escalation, fix the Pillow crash, add `test_settings.py` | 1–2 days |
| 3 | Write the authorization tests that Phase 0 makes pass | 0.5 day |
| 4 | **Phase 1.1** — make the WebSocket two-way, fix `ConversationConsumer` | 3–5 days |
| 5 | **Phase 1.2–1.3** — read receipts, `left_at` semantics, `unread_count` N+1 | 2 days |
| 6 | **Phase 1.4–1.6** — pagination, search, friend list, model cleanups | 3 days |
| 7 | **Phase 2** — frontend, one vertical slice at a time (auth → friends → conversations → messages) | 4–6 weeks |
| 8 | **Phase 3** — security, performance, ops, docs | 1–2 weeks |

**Phase 0 first.** It is a day of work that closes four vulnerabilities, and everything else built on top of the current code inherits those problems.

---

*This roadmap reflects the repository as of 2026-10-19. The fixes in section 0.5 were applied and verified during that review: `manage.py check` passes and all 30 tests pass.*

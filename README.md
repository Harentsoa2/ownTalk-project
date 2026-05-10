# ownTalkAI

ownTalkAI is an AI-assisted video conversation workspace. It lets users create custom AI agents, run live video sessions, generate summaries, browse transcripts, replay recordings, and manage premium access.

## Features

- Public landing page available to signed-in and signed-out users.
- Email/password, Google, and GitHub authentication with Better Auth.
- Protected dashboard for sessions, agents, and billing.
- Create, update, delete, search, and paginate AI agents.
- Create, update, delete, search, filter, and paginate sessions.
- Real-time video sessions with Stream Video.
- AI agent support during live sessions.
- Session statuses: upcoming, active, processing, completed, cancelled.
- Automatic summary after a completed session.
- Searchable transcript with highlighted matches.
- Recording playback when a recording URL is available.
- Post-session AI chat based on the session summary.
- Free usage limits for agents and sessions.
- Premium plan management and customer portal with Polar.
- Stream webhooks for session status updates and post-call processing.
- Inngest jobs for async background workflows.
- Responsive red themed ownTalkAI interface.

## Architecture

### Global Architecture Diagram

```mermaid
flowchart TD
  U["User"] --> LP["Public landing page"]
  LP --> AUTH["Sign in / Sign up"]
  AUTH --> BA["Better Auth"]
  BA --> DASH["Protected dashboard"]

  DASH --> AG["Agents module"]
  DASH --> ME["Sessions module"]
  DASH --> PR["Premium module"]

  AG --> TRPC["tRPC API"]
  ME --> TRPC
  PR --> TRPC

  TRPC --> DB["Neon PostgreSQL"]
  TRPC --> POLAR["Polar billing"]
  TRPC --> STREAM["Stream Video and Chat"]

  ME --> CALL["Call page /call/:meetingId"]
  CALL --> STREAM
  CALL --> AI["Realtime AI agent"]
  AI --> OPENAI["OpenAI"]

  STREAM --> WEBHOOK["Webhook API"]
  WEBHOOK --> DB
  WEBHOOK --> INNGEST["Inngest jobs"]
  INNGEST --> DB
  INNGEST --> OPENAI
```

### Module Diagram

```mermaid
flowchart LR
  APP["src/app"] --> HOME_ROUTE["Landing route"]
  APP --> AUTH_ROUTES["Auth routes"]
  APP --> DASH_ROUTES["Dashboard routes"]
  APP --> API_ROUTES["API routes"]
  APP --> CALL_ROUTE["Call route"]

  MODULES["src/modules"] --> HOME["home"]
  MODULES --> AUTH_MODULE["auth"]
  MODULES --> DASH_MODULE["dashboard"]
  MODULES --> AGENTS["agents"]
  MODULES --> MEETINGS["meetings"]
  MODULES --> CALL_MODULE["call"]
  MODULES --> PREMIUM["premium"]

  SHARED["Shared layer"] --> UI["components/ui"]
  SHARED --> DB_LAYER["db"]
  SHARED --> LIB["lib"]
  SHARED --> TRPC_LAYER["trpc"]
  SHARED --> JOBS["inngest"]
```

### Session Flow Diagram

```mermaid
sequenceDiagram
  participant User
  participant App as Next.js App
  participant TRPC as tRPC
  participant DB as Database
  participant Stream as Stream Video
  participant AI as AI Agent
  participant Inngest

  User->>App: Create a session
  App->>TRPC: meetings.create
  TRPC->>DB: Save session
  TRPC->>Stream: Create video call
  User->>App: Join call route
  App->>Stream: Connect to the call
  App->>AI: Start AI agent
  Stream-->>App: Session is active
  Stream->>App: End-of-call webhook
  App->>DB: Set status to processing
  App->>Inngest: Start summary and transcript workflow
  Inngest->>DB: Save final session data
  User->>App: Read summary, transcript, recording, and AI chat
```

## Project Structure

```txt
src/
  app/
    page.tsx                     Public landing page
    layout.tsx                   Root layout and global providers
    globals.css                  Tailwind/shadcn theme and ownTalkAI colors
    (auth)/                      Sign-in and sign-up pages
    (dashboard)/                 Protected dashboard routes
    api/
      auth/[...all]/             Better Auth API
      trpc/[trpc]/               tRPC endpoint
      webhook/                   Stream Video and Stream Chat webhooks
      inngest/                   Inngest endpoint
    call/[meetingId]/            Video call page

  modules/
    home/                        Landing page UI
    auth/                        Sign-in and sign-up UI
    dashboard/                   Sidebar, navbar, command search, user menu
    agents/                      Agent CRUD, filters, schemas, tRPC procedures
    meetings/                    Session CRUD, call states, summary, transcript, chat
    call/                        Lobby, Stream connection, active call, ended call
    premium/                     Plans, free limits, checkout, customer portal

  components/
    ui/                          Reusable shadcn/ui components
    data-table.tsx               Generic TanStack table
    data-pagination.tsx          Generic pagination
    empty-state.tsx              Empty state
    error-state.tsx              Error state
    loading-state.tsx            Loading state

  db/
    schema.ts                    Drizzle schema
    index.ts                     Database connection

  lib/
    auth.ts                      Better Auth configuration
    auth-client.ts               Better Auth client
    stream-video.ts              Stream Video configuration
    stream-chat.ts               Stream Chat configuration
    meeting-agent.ts             AI agent connection for sessions
    polar.ts / polar-api.ts      Polar integration
    avatar.tsx                   Avatar generation
    utils.ts                     Shared helpers

  trpc/
    init.ts                      tRPC initialization and middleware
    routers/_app.ts              Main tRPC router
    client.tsx                   Client-side tRPC provider
    server.tsx                   Server-side tRPC helpers

  inngest/
    client.ts                    Inngest client
    functions.ts                 Background functions

public/
  logo.svg                       ownTalkAI logo
  *.svg                          State illustrations
```

## Main Application Flow

1. The user lands on `/`.
2. The user signs in or creates an account through `/sign-in` or `/sign-up`.
3. The dashboard loads agents, sessions, and subscription data through tRPC.
4. The user creates an AI agent with custom instructions.
5. The user creates a session and assigns an agent to it.
6. The session opens a Stream Video call through `/call/[meetingId]`.
7. The AI agent can join the call and assist the conversation.
8. Stream webhooks update the session status.
9. When the session ends, the app processes the summary, transcript, recording, and AI chat.
10. Free limits and premium plans are enforced through tRPC procedures and Polar.

## Tech Stack

- Next.js 15 with App Router
- React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui and Radix UI
- tRPC with TanStack Query
- Drizzle ORM
- Neon Database / PostgreSQL
- Better Auth
- Stream Video and Stream Chat
- OpenAI / realtime AI agent
- Inngest
- Polar
- Zod
- React Hook Form

## Main Routes

- `/` - public landing page
- `/sign-in` - sign in
- `/sign-up` - sign up
- `/meetings` - sessions list
- `/meetings/[meetingId]` - session detail
- `/agents` - AI agents list
- `/agents/[agentId]` - AI agent detail
- `/call/[meetingId]` - video call
- `/upgrade` - premium plans

## Development Commands

```bash
npm install --legacy-peer-deps
npm run dev
```

## Useful Commands

```bash
# Production build
npm run build

# Production server
npm run start

# Database
npm run db:push
npm run db:studio

# Local Inngest
npm run dev:inngest

# Stream webhooks through ngrok
npm run dev:webhook
```

## Environment Variables

The project uses a `.env` file for external services:

- Neon / PostgreSQL database
- Better Auth
- Google OAuth
- GitHub OAuth
- Stream Video
- Stream Chat
- OpenAI
- Polar
- Public application URL

Never commit secret values from `.env`.

## Notes

- Dashboard routes are protected. Signed-out users are redirected to `/sign-in`.
- The landing page is public and does not depend on the user session.
- The current visual identity uses the red `ownTalkAI` theme.

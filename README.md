# ownTalkAI

ownTalkAI est une application web de conversations vidéo assistées par IA. Elle permet de créer des agents IA personnalisés, de lancer des sessions vidéo, de générer des résumés, de consulter les transcriptions et de gérer l'accès premium.

## Fonctionnalités

- Landing page publique accessible avec ou sans connexion.
- Authentification par email/mot de passe, Google et GitHub avec Better Auth.
- Dashboard protégé pour gérer les sessions, les agents et l'abonnement.
- Création, modification, suppression, recherche et pagination des agents IA.
- Création, modification, suppression, recherche et filtrage des sessions.
- Sessions vidéo en temps réel avec Stream Video.
- Agent IA capable de rejoindre une session et d'assister les participants.
- Statuts de session : upcoming, active, processing, completed, cancelled.
- Résumé automatique après une session terminée.
- Transcription consultable avec recherche et surlignage.
- Lecture d'enregistrement vidéo quand une recording URL est disponible.
- Chat post-session pour poser des questions à l'IA sur le résumé.
- Limites gratuites sur les agents et les sessions.
- Gestion des plans premium et du portail client avec Polar.
- Webhooks Stream pour mettre à jour les statuts et déclencher les traitements.
- Jobs Inngest pour les traitements asynchrones.
- Interface responsive avec un thème visuel rouge ownTalkAI.

## Architecture Du Projet

### Schema Global

```mermaid
flowchart TD
  U[Utilisateur] --> LP[Landing page publique /]
  LP --> AUTH[Auth: sign-in / sign-up]
  AUTH --> BA[Better Auth]
  BA --> DASH[Dashboard protege]

  DASH --> AG[Module Agents]
  DASH --> ME[Module Sessions]
  DASH --> PR[Module Premium]

  AG --> TRPC[tRPC API]
  ME --> TRPC
  PR --> TRPC

  TRPC --> DB[(Neon PostgreSQL)]
  TRPC --> POLAR[Polar Billing]
  TRPC --> STREAM[Stream Video / Chat]

  ME --> CALL[Page Call /call/[meetingId]]
  CALL --> STREAM
  CALL --> AI[Agent IA temps reel]
  AI --> OPENAI[OpenAI]

  STREAM --> WEBHOOK[API Webhook]
  WEBHOOK --> DB
  WEBHOOK --> INNGEST[Inngest Jobs]
  INNGEST --> DB
  INNGEST --> OPENAI
```

### Schema Des Modules

```mermaid
flowchart LR
  APP[src/app] --> HOME[home]
  APP --> AUTH[auth]
  APP --> DASH[dashboard]
  APP --> API[api]
  APP --> CALL[call]

  MODULES[src/modules] --> MHOME[home]
  MODULES --> MAUTH[auth]
  MODULES --> MDASH[dashboard]
  MODULES --> MAGENTS[agents]
  MODULES --> MMEET[meetings]
  MODULES --> MCALL[call]
  MODULES --> MPREMIUM[premium]

  SHARED[shared] --> UI[components/ui]
  SHARED --> DB[db]
  SHARED --> LIB[lib]
  SHARED --> TRPC[trpc]
  SHARED --> JOBS[inngest]
```

### Schema Du Flux Session

```mermaid
sequenceDiagram
  participant User as Utilisateur
  participant App as Next.js App
  participant TRPC as tRPC
  participant DB as Database
  participant Stream as Stream Video
  participant AI as Agent IA
  participant Inngest as Inngest

  User->>App: Cree une session
  App->>TRPC: meetings.create
  TRPC->>DB: Enregistre la session
  TRPC->>Stream: Cree l'appel video
  User->>App: Rejoint /call/[meetingId]
  App->>Stream: Connexion a l'appel
  App->>AI: Demarre l'agent IA
  Stream-->>App: Session active
  Stream->>App: Webhook fin d'appel
  App->>DB: Statut processing
  App->>Inngest: Traitement resume/transcript
  Inngest->>DB: Sauvegarde resume et donnees finales
  User->>App: Consulte resume, transcript, recording et chat IA
```

### Arborescence

```txt
src/
  app/
    page.tsx                     Landing page publique
    layout.tsx                   Layout racine, providers globaux
    globals.css                  Theme Tailwind/shadcn et couleurs ownTalkAI
    (auth)/                      Pages de connexion et inscription
    (dashboard)/                 Routes protegees du dashboard
    api/
      auth/[...all]/             API Better Auth
      trpc/[trpc]/               Endpoint tRPC
      webhook/                   Webhooks Stream Video et Stream Chat
      inngest/                   Endpoint Inngest
    call/[meetingId]/            Page d'appel video

  modules/
    home/                        Landing page
    auth/                        UI sign-in / sign-up
    dashboard/                   Sidebar, navbar, recherche globale, user menu
    agents/                      CRUD agents, filtres, schemas, procedures tRPC
    meetings/                    CRUD sessions, appels, resume, transcript, chat
    call/                        Lobby, connexion Stream, appel actif, fin d'appel
    premium/                     Plans, limites gratuites, checkout, portail client

  components/
    ui/                          Composants shadcn/ui reutilisables
    data-table.tsx               Table generique TanStack
    data-pagination.tsx          Pagination generique
    empty-state.tsx              Etat vide
    error-state.tsx              Etat erreur
    loading-state.tsx            Etat chargement

  db/
    schema.ts                    Schema Drizzle
    index.ts                     Connexion base de donnees

  lib/
    auth.ts                      Configuration Better Auth
    auth-client.ts               Client Better Auth
    stream-video.ts              Configuration Stream Video
    stream-chat.ts               Configuration Stream Chat
    meeting-agent.ts             Connexion agent IA aux sessions
    polar.ts / polar-api.ts      Integration Polar
    avatar.tsx                   Generation d'avatars
    utils.ts                     Helpers partages

  trpc/
    init.ts                      Initialisation tRPC et middlewares
    routers/_app.ts              Routeur principal
    client.tsx                   Provider client tRPC
    server.tsx                   Helpers tRPC serveur

  inngest/
    client.ts                    Client Inngest
    functions.ts                 Fonctions background

public/
  logo.svg                       Logo ownTalkAI
  *.svg                          Illustrations d'etats
```

## Flux Principal De L'Application

1. L'utilisateur arrive sur la landing page `/`.
2. Il se connecte ou cree un compte via `/sign-in` ou `/sign-up`.
3. Le dashboard charge les agents, sessions et informations d'abonnement via tRPC.
4. L'utilisateur cree un agent IA avec des instructions personnalisees.
5. L'utilisateur cree une session et l'associe a un agent.
6. La session ouvre un appel Stream Video via `/call/[meetingId]`.
7. L'agent IA peut rejoindre l'appel et assister la conversation.
8. Les webhooks Stream mettent a jour le statut de la session.
9. Une fois terminee, la session passe en traitement puis affiche resume, transcription, enregistrement et chat IA.
10. Les limites gratuites et plans premium sont controles par les procedures tRPC et Polar.

## Stack Technique

- Next.js 15 avec App Router
- React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui et Radix UI
- tRPC avec TanStack Query
- Drizzle ORM
- Neon Database / PostgreSQL
- Better Auth
- Stream Video et Stream Chat
- OpenAI / agent IA temps reel
- Inngest
- Polar
- Zod
- React Hook Form

## Routes Principales

- `/` : landing page publique
- `/sign-in` : connexion
- `/sign-up` : inscription
- `/meetings` : liste des sessions
- `/meetings/[meetingId]` : detail d'une session
- `/agents` : liste des agents IA
- `/agents/[agentId]` : detail d'un agent IA
- `/call/[meetingId]` : appel video
- `/upgrade` : plans premium

## Commandes De Développement

```bash
npm install --legacy-peer-deps
npm run dev
```

## Commandes Utiles

```bash
# Build production
npm run build

# Start production
npm run start

# Base de donnees
npm run db:push
npm run db:studio

# Inngest local
npm run dev:inngest

# Webhooks Stream via ngrok
npm run dev:webhook
```

## Variables D'Environnement

Le projet utilise un fichier `.env` pour configurer les services externes :

- Base de donnees Neon / PostgreSQL
- Better Auth
- Google OAuth
- GitHub OAuth
- Stream Video
- Stream Chat
- OpenAI
- Polar
- URL publique de l'application

Ne jamais commiter les valeurs secretes du fichier `.env`.

## Notes

- Les routes dashboard sont protegees : un utilisateur non connecte est redirige vers `/sign-in`.
- La landing page reste publique et ne depend pas de la session utilisateur.
- Le design actuel utilise l'identite visuelle rouge `ownTalkAI`.

# DevConnect — Professional Developer Networking Platform
> **Internship Submission Build** • **15-Day Production Sprint** • **Full-Stack Monorepo**

```
    ____             ______                            __
   / __ \___ _   __ / ____/___  ____  ____  ___  _____/ /_
  / / / / _ \ | / // /   / __ \/ __ \/ __ \/ _ \/ ___/ __/
 / /_/ /  __/ |/ // /___/ /_/ / / / / / / /  __/ /__/ /_
/_____/\___/|___/ \____/\____/_/ /_/_/ /_/\___/\___/\__/
```

---

## 📂 Monorepo System Tree

```
devconnect/
├── packages/
│   └── types/                      # [Shared Types Package]
│       ├── src/
│       │   ├── user.types.ts       # User profiles & input shapes
│       │   ├── project.types.ts    # Portfolio project schemas
│       │   ├── blog.types.ts       # Technical markdown post interfaces
│       │   ├── connection.types.ts # Peer connection status states
│       │   ├── notification.types.ts
│       │   └── index.ts            # Global barrel exports
│       ├── package.json
│       └── tsconfig.json
├── apps/
│   ├── client/                     # [React 18 + Vite 5 Frontend SPA]
│   │   ├── src/
│   │   │   ├── api/                # Axios endpoints mapping
│   │   │   ├── components/
│   │   │   │   ├── ui/             # Reusable UI primitives (Button, Input, Badge)
│   │   │   │   ├── layout/         # VSC-Explorer Sidebar, Topbar, Bottombar
│   │   │   │   └── features/       # Notification Bells, Socket Providers
│   │   │   ├── hooks/              # useSocket, useDebounce, useToast
│   │   │   ├── pages/              # Login, Register, Dashboard, Profile, Discover
│   │   │   ├── store/              # Zustand Auth Store
│   │   │   ├── router/             # React Router 6 Guarded Tree
│   │   │   └── App.tsx             # Application wrapper
│   │   └── tailwind.config.ts      # Premium color palettes
│   └── server/                     # [Express + Node + TypeScript Backend]
│       ├── src/
│       │   ├── config/             # DB clients, Cloudinary fallback, env Zod
│       │   ├── middleware/         # Auth verify, error catcher, upload multer
│       │   ├── modules/            # Auth, Users, Projects, Blogs, Connections
│       │   ├── socket/             # Real-time event room joins
│       │   └── server.ts           # HTTP server bootstrapping
│       └── prisma/
│           └── schema.prisma       # Prisma Schema
```

---

## 📊 Database Models (Entity Relationship Diagram)

Below is the database ERD showing relations and unique indexes:

```mermaid
erDiagram
    User ||--o{ Project : writes
    User ||--o{ BlogPost : publishes
    User ||--o{ Connection : requester
    User ||--o{ Connection : addressee
    User ||--o{ Endorsement : endorses
    User ||--o{ Endorsement : receives
    User ||--o{ Notification : checks

    User {
        string id PK
        string email UK
        string username UK
        string passwordHash
        string githubId
        string displayName
        string avatarUrl
        string bio
        string location
        string websiteUrl
        string_array skills
        datetime createdAt
        datetime updatedAt
    }

    Project {
        string id PK
        string title
        string description
        string_array techStack
        string liveUrl
        string repoUrl
        string coverImage
        string authorId FK
        datetime createdAt
        datetime updatedAt
    }

    BlogPost {
        string id PK
        string title
        string slug UK
        string content
        string excerpt
        string coverImage
        boolean published
        string authorId FK
        datetime createdAt
        datetime updatedAt
    }

    Connection {
        string id PK
        enum status
        string requesterId FK
        string addresseeId FK
        datetime createdAt
        datetime updatedAt
    }

    Endorsement {
        string id PK
        string skill
        string endorserId FK
        string endorsedId FK
        datetime createdAt
    }

    Notification {
        string id PK
        enum type
        string message
        boolean read
        json metadata
        string userId FK
        datetime createdAt
    }
```

---

## ⚡ API Endpoint Schema Contracts

Every route returns a standard response envelope:
`{ "success": true, "data": T, "message": "Optional feedback" }`

| Route Endpoint | Method | Auth | Payload Interface | Success Response / Description |
| :--- | :---: | :---: | :--- | :--- |
| `/api/auth/register` | `POST` | `No` | `RegisterInput` | Returns registered User Profile and session JWT token |
| `/api/auth/login` | `POST` | `No` | `LoginInput` | Returns session JWT token and User Profile data |
| `/api/auth/logout` | `POST` | `Yes` | `None` | Clears HttpOnly cookies token session |
| `/api/auth/me` | `GET` | `Yes` | `None` | Returns profile info for current authenticated session |
| `/api/auth/check-username` | `GET` | `No` | `?username=string` | Debounced query returning `{ "available": boolean }` |
| `/api/users/discover` | `GET` | `Opt` | `?skills=a,b&location=c` | Returns paginated feed of matching developers |
| `/api/users/profile/:username` | `GET` | `Opt` | `None` | Returns profile metadata, connections status, skills |
| `/api/users/me` | `PATCH` | `Yes` | `UpdateProfileInput` | Updates name, bio, location, links, and skill list |
| `/api/users/me/avatar` | `PATCH` | `Yes` | `Multipart/Form-Data` | Updates profile avatar (max 2MB, Cloudinary upload) |
| `/api/users/endorse` | `POST` | `Yes` | `{ userId, skill }` | Endorses skill; creates socket notice |
| `/api/connections` | `POST` | `Yes` | `{ addresseeId }` | Sends connection invitation; creates notification |
| `/api/connections/:id` | `PATCH` | `Yes` | `{ action: 'ACCEPTED'\|'REJECTED' }` | Accepts/Declines invitations; triggers notifications |
| `/api/connections` | `GET` | `Yes` | `None` | Lists all active connected developers |
| `/api/connections/pending` | `GET` | `Yes` | `None` | Lists incoming connection invitations |
| `/api/connections/sent` | `GET` | `Yes` | `None` | Lists outgoing sent connection invitations |
| `/api/projects` | `POST` | `Yes` | `CreateProjectInput` | Adds new showcase project to profile |
| `/api/projects/:id` | `PATCH` | `Yes` | `UpdateProjectInput` | Modifies showcase project details |
| `/api/projects/:id` | `DELETE` | `Yes` | `None` | Deletes project showcase card from profile |
| `/api/blog` | `POST` | `Yes` | `CreateBlogPostInput` | Composes article (stores slug, supports Markdown) |
| `/api/blog/:slug` | `GET` | `Opt` | `None` | Returns full blog details with GFM rendering |

---

## 📡 Real-Time Socket Event Interfaces

All websocket connections join a secure room matching their authentication id: `user:${userId}`.

| Event Protocol Name | Origin | Trigger Cause | Payload Structure |
| :--- | :---: | :--- | :--- |
| `notification:new` | Server | A connection is requested, accepted, or a skill is endorsed | `Notification` |
| `connection:request` | Server | Peer sends an invitation request | `{ connection, requester }` |
| `connection:accepted` | Server | Peer accepts your connection invitation | `{ connection }` |

---

## 🗒️ Internship Dev Journal (15-Day Production Sprint)

### Day 1–2: Monorepo & Schema Architecture
*   *Milestone*: Configured workspace folders, dependencies, TypeScript outputs, and the PostgreSQL schema.
*   *Challenge*: Creating database relations for connections. Self-referential relations (`requester` and `addressee`) on `Connection` model required naming conventions in Prisma to compile cleanly.

### Day 3–5: Auth Pipeline & Zod Handshake
*   *Milestone*: Standardized JWT cookie sessions, validation middleware, and split-screen Login/Register pages.
*   *Lesson*: Created username check debouncing (500ms). Discovered that if the database server is unreachable during registration, the input validator would print "Username taken". Added explicit catching to show a detailed "DB Offline" status instead of blocking users.

### Day 6–9: Profiles CRUD & Fallback Storage
*   *Milestone*: Implemented editable profiles, project showcase additions, deletions, and markdown blog systems.
*   *Decision*: Cloudinary avatar uploading requires active keys. Built a local disk storage upload service that automatically hosts files statically on port 3001 if Cloudinary variables are missing in `.env`.

### Day 10–12: Network Connections & Socket Events
*   *Milestone*: Enabled connection invitations, skill endorsements, and Socket.io room joins.
*   *Detail*: Skill endorsements require a triple unique constraint in Prisma (`endorserId_endorsedId_skill`) to prevent duplicate endorsements.

### Day 13–15: Refinement & UX Handcrafting
*   *Milestone*: Added the custom monospaced IDE layout, VSC-style Sidebar directories (`dashboard.tsx`, `blog.md`), and compilation validation.
*   *Verification*: Checked and fixed all typescript variables, resolving unused parameter flags. Verified `npm run typecheck` passes with zero errors.

---

## 🚀 Running the Project

### 1. Configuration
Write database credentials to `apps/server/.env`:
```env
DATABASE_URL="your-postgresql-url"
JWT_SECRET="secure-key-string"
```

### 2. Installations & Tables Creation
Run the commands inside the main directory:
```bash
# Install dependencies
npm install

# Build shared package
npm run build --workspace=packages/types

# Sync database tables
npx prisma generate --schema=apps/server/prisma/schema.prisma
cd apps/server && npx prisma db push && cd ../..
```

### 3. Start Servers
Launch the dev environment:
```bash
npm run dev
```
Open [http://localhost:5173/](http://localhost:5173/) on your browser.

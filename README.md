# TeamBoard

A production-quality multi-tenant task management application with strict tenant isolation and role-based access control.

---

## Project Overview

TeamBoard allows users to create and join workspaces. Each workspace has its own isolated data - members can only see and interact with data inside workspaces they belong to. Tasks, members, and roles are all scoped to a workspace.

---

## Tech Stack


### Backend (`/server`)
- **Node.js + Express** 
- **TypeScript** 
- **MongoDB + Mongoose**
- **JWT** 
- **bcryptjs** 
- **Zod** 

### Frontend (`/web`)
- **Next.js**
- **TypeScript** 
- **Tailwind CSS** 
- **TanStack Query** 
- **Axios** 
- **Lucide React** 

---

## Monorepo Structure

This is an **npm workspaces** monorepo. A single `npm install` at the root installs all packages and creates workspace symlinks so both `server` and `web` can import `@teamboard/shared` directly.

```
teamboard/
├── package.json          # workspace root
├── shared/               # @teamboard/shared — Zod schemas + TS types
├── server/               # Express API
└── web/                  # Next.js app
```

The shared package is listed in both `server/package.json` and `web/package.json` as `"@teamboard/shared": "*"`. npm workspaces symlinks it from `node_modules/@teamboard/shared → ../../shared`. `ts-node-dev` (server) and Next.js `transpilePackages` (web) both handle the TypeScript source files directly — no separate build step required.

---

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (provide a MongoDB Atlas URI)

### Install All Dependencies (from repo root)

```bash
npm install
```

### Backend Setup

```bash
cd server
cp .env.example .env
# Edit .env with your values
npm run dev
```

### Frontend Setup

```bash
cd web
cp .env.local.example .env.local
# Edit .env.local with your API URL
npm run dev
```

### Seed the Database

```bash
cd server
npx ts-node scripts/seed.ts
```

This creates the following accounts (password: `password123`):

| Email              | Workspace A      | Workspace B     |
|--------------------|------------------|-----------------|
| owner@test.com     | OWNER            | VIEWER          |
| member@test.com    | MEMBER           | OWNER           |
| viewer@test.com    | VIEWER           | —               |

---

## Architecture

### Multi-Tenancy Model

TeamBoard uses **shared collections with workspaceId filtering**. There is one `tasks` collection, one `workspace_members` collection, etc., and every query is scoped by `workspaceId`. This is simpler to maintain than database-per-tenant while still enforcing strict isolation at the application layer.

Key rules:
- Every data query includes `{ workspaceId }` as a filter.
- Workspace access is verified by `workspaceAccessMiddleware` on every request.

### RBAC (Role-Based Access Control)

Three roles exist per workspace membership:

| Role    | Read Tasks | Write Tasks | Manage Members | Delete Workspace |
|---------|-----------|-------------|----------------|------------------|
| OWNER   | ✓         | ✓           | ✓              | ✓                |
| MEMBER  | ✓         | ✓           | ✗              | ✗                |
| VIEWER  | ✓         | ✗           | ✗              | ✗                |

RBAC is enforced **server-side** via `requireRole` middleware. Client-side role checks are UI-only and not trusted for security.


## API Endpoints

### Auth
```
POST /api/auth/signup
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

### Workspaces
```
GET    /api/workspaces
POST   /api/workspaces
GET    /api/workspaces/:id
DELETE /api/workspaces/:id        [OWNER only]
```

### Members
```
GET    /api/workspaces/:id/members
POST   /api/workspaces/:id/members/invite   [OWNER only]
PATCH  /api/workspaces/:id/members/:mid     [OWNER only]
DELETE /api/workspaces/:id/members/:mid     [OWNER only]
```

### Tasks
```
GET    /api/workspaces/:id/tasks            [filters: status, assigneeId]
POST   /api/workspaces/:id/tasks            [OWNER, MEMBER]
PATCH  /api/workspaces/:id/tasks/:tid       [OWNER, MEMBER]
DELETE /api/workspaces/:id/tasks/:tid       [OWNER, MEMBER]
```

All responses follow the shape:
```json
{ "success": true, "data": { ... } }
{ "success": false, "message": "..." }
```

---



## Running Tests - Tests are written by AI(because I'm i never writen tests in my any project so am familiar with them)

```bash
cd server
# Ensure MongoDB is running
npm test
```

Tests cover:
- Cross-tenant read blocking (User in Workspace A cannot read Workspace B tasks)
- Cross-tenant write blocking (cannot update/delete tasks across workspaces)
- VIEWER cannot create, update, or delete tasks
- MEMBER cannot invite other members
- OWNER has full access
- JWT validation returns 401 for missing or invalid tokens

---


## Assumptions & Design Decisions

- **Email as identity**: Users are identified by email. No username field.
- **Assignee validation**: Task assignee must be a member of the same workspace (enforced server-side).
- **Workspace ID from route**: `workspaceId` is never trusted from the request body to prevent tenant hopping.

- **No pagination**: Task lists are returned in full. Pagination can be added as an improvement.
- **No refresh tokens**: JWTs are long-lived (7d). Refresh token rotation can be added for production hardening.

---

## Potential Improvements

- Add refresh tokens and token rotation
- Paginate task lists
- Email notifications for workspace invites
- Task due dates and priority levels
- File attachments on tasks using AWS-S3
- Rate limiting on auth endpoints

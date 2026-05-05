# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### DevCloud Universe (artifacts/devcloud)
- **Type**: React + Vite frontend (preview path: /)
- **Purpose**: Cloud IDE platform like Replit with AI coding assistant
- **Pages**: Dashboard (/), Projects (/projects), IDE (/projects/:id/ide), New Project (/new-project)
- **AI**: OpenAI GPT-5.4 streaming chat via SSE (AI Copilot in IDE)

### API Server (artifacts/api-server)
- **Routes**: /projects (CRUD), /projects/:id/files (CRUD), /projects/:id/deploy, /projects/:id/deployments, /dashboard/stats, /openai/conversations (CRUD + SSE streaming)

## Database Schema
- `projects` — cloud IDE projects
- `project_files` — files within projects
- `deployments` — deployment records per project
- `conversations` — AI chat conversations
- `messages` — chat messages

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

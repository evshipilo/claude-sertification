# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server with Turbopack
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint check
npm run test         # Run Vitest tests
npm run setup        # First-time setup: install + Prisma generate + migrate
npm run db:reset     # Force reset the database
```

Run a single test file:
```bash
npx vitest run src/components/__tests__/SomeComponent.test.tsx
```

## Architecture

UIGen is an AI-powered React component generator. Users describe components in a chat, Claude generates code using tool calls, and the result renders live in an iframe preview.

### Data flow

```
User message → /api/chat (streaming)
    → Claude (with str_replace_editor + file_manager tools)
    → VirtualFileSystem (in-memory Map)
    → FileSystemContext broadcasts changes
    → PreviewFrame transforms JSX via Babel + renders in iframe
    → CodeEditor reflects updated files
```

### Key abstractions

**Virtual File System** (`src/lib/file-system.ts`): An in-memory Map-based FS that Claude's tools read/write. Serialized to JSON and stored in the `Project.data` DB column for persistence.

**Claude Tools** (`src/lib/tools/`):
- `str_replace_editor` — view, create, and edit files (line-based str_replace and insert)
- `file_manager` — rename and delete files

**Contexts** (`src/lib/contexts/`):
- `FileSystemProvider` — owns VirtualFileSystem state, exposes file CRUD, broadcasts changes
- `ChatProvider` — wraps Vercel AI SDK's `useChat`, wires tool results back to FileSystemContext

**Live Preview** (`src/components/preview/PreviewFrame.tsx`): Renders an iframe with a Babel-transformed bundle. An import map points React/ReactDOM to esm.sh CDN. Entry point auto-detected (App.jsx, index.tsx, etc.).

**Provider** (`src/lib/provider.ts`): Returns the Anthropic language model, or a `MockLanguageModel` if `ANTHROPIC_API_KEY` is not set.

### Routing

- `/` — home, redirects authenticated users to their last project
- `/[projectId]` — project workspace (chat + preview + code editor)
- `/api/chat` — POST, streams Claude responses; `maxDuration = 120`

### Auth

JWT sessions (7-day), httpOnly cookie, bcrypt passwords. `middleware.ts` protects routes. Server actions in `src/actions/` handle sign-up/sign-in/sign-out and project CRUD.

### Database

Prisma with SQLite. Two models: `User` and `Project`. `Project.messages` stores JSON-serialized chat history; `Project.data` stores the serialized virtual file system.

### Environment variables

```
ANTHROPIC_API_KEY=   # Required for real AI responses
JWT_SECRET=          # Required for auth
```
The database schema is defined in the @prisma/schema.prisma file. Reference it anytime you need to understand the structure of data stored in the database.

# Use comments sparingly. Only comment complex code.

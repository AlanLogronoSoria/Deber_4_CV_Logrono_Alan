# AGENTS.md — Agent instructions for this repository

Purpose: Give concise, high-value guidance so AI coding agents are productive immediately.

Quick context
- Type: Expo + React Native app using TypeScript and `expo-router` (file-based routing).
- Environment vars are loaded in [src/shared/config/env.ts](src/shared/config/env.ts).

Useful commands
- `npm install` — install dependencies.
- `npm start` — run the dev server (`expo start`).
- `npm run android` / `npm run ios` / `npm run web` — open specific platforms.
- `npm run lint` — run linter.
- `npm run reset-project` — resets starter code (see [README.md](README.md)).

Key files and locations
- [README.md](README.md) — high-level project info and dev quickstart.
- [package.json](package.json) — scripts and dependencies.
- [tsconfig.json](tsconfig.json) — TypeScript config (project extends `expo/tsconfig.base`).
- [src/shared/config/env.ts](src/shared/config/env.ts) — env var checks: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
- [src/entities/proyecto-tesis/api/proyectoApi.ts](src/entities/proyecto-tesis/api/proyectoApi.ts) — example API integration (Supabase).
- [src/pages/home/ui/HomeScreen.tsx](src/pages/home/ui/HomeScreen.tsx) — example page entrypoint.

Conventions & notes for agents
- Follow the "link, don't embed" principle: prefer linking to existing docs (`README.md`, code files) rather than copying content.
- Make minimal, focused changes unless the user asks for larger refactors.
- Ask before running or suggesting commands that change project state (installing packages, publishing, or resetting project).
- TypeScript is strict (`"strict": true` in `tsconfig.json`) — prefer type-safe edits and run type checks.

Environment variables
- The app expects `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` (see [src/shared/config/env.ts](src/shared/config/env.ts)).
- Do NOT commit a `.env` with secrets. If needed, ask the user to provide a `.env` or `.env.example` file.

When to create or update customization files
- Prefer creating `AGENTS.md` at the repo root for global agent instructions. Use `.github/copilot-instructions.md` only when project-wide instructions should live in `.github/`.

Suggested next customizations
- Add a small `.github/copilot-instructions.md` that sets `applyTo` patterns for tests or backend folders if/when introduced.
- Add prompts/skills for common repetitive tasks (e.g., running migrations, generating entities).

If anything here should be expanded or focused on a specific area, tell me which area and I'll update this file accordingly.

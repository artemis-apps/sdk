# Persistence and runtime

## Persistence

- One SQLite file per app (`DATABASE_PATH`), through **Drizzle ORM** on `better-sqlite3`.
- Entities are Drizzle tables declared in `*.entity.ts`. Packages may contribute tables (`@ismou-workspace/app-server` exports `platformTables`); the app aggregates everything in `src/database/schema.ts`.
- `drizzle-kit generate` writes SQL migrations into the app's `api/drizzle/`. They're applied automatically at startup. Never edit or hand-write them.

## Runtime and deployment

- Node 26 LTS, ESM, TypeScript 7.
- The SDK's packages are published compiled (`dist/`); within a repository, its own packages are used as TypeScript sources. APIs are bundled with esbuild into `dist/server.mjs` (native `better-sqlite3` and `sharp` stay external). Web clients are built by Vite into `web/dist`, served by the API with SPA fallback.
- Each `Dockerfile` (build context = repository root) produces a small image: bundled server, web build, migrations, production `node_modules` for native modules, a `/data` volume for SQLite. The core's is all a deployment needs; the apps' run an app on a server of its own.
- `pnpm package` packs a built app into its marketplace bundle (`dist/`). In production, the core runs the apps installed from the marketplace as processes of its own, their files and data in `/data/apps` (see [Marketplace](marketplace.md)); the core's `deploy/docker-compose.yml` runs it.

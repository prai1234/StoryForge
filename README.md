# StoryForge

A web-based platform that enables fiction writers to create manuscripts, manage story worlds, organize character information, track locations, maintain story timelines, and detect continuity issues from a single workspace.

## MVP setup

Use Node.js 22+ (a supported LTS version), npm and MongoDB. Clone the repository, then run `npm install` at the root. Copy `backend/.env.example` to `backend/.env` and set MONGODB_URI, CLIENT_ORIGIN and a strong JWT_ACCESS_SECRET. Generate a secret using:

```sh
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Run `npm run dev` and visit http://localhost:5173. Register with a password of at least 12 characters. Create a project, chapter and scene. MongoDB must be running. The backend listens on port 5000. For production, set NODE_ENV=production and CLIENT_ORIGIN to the actual HTTPS origin, run npm run build then npm start. Use a TLS reverse proxy and restricted MongoDB access. Never commit .env.

## Features
- JWT access tokens and rotating HttpOnly refresh cookies.
- Private projects, chapters and scenes, character and location profiles and worldbuilding notes.
- Plain-text editor, word counts, version-aware debounced saves and local IndexedDB recovery.
- Manual revision snapshots, scene references, PDF and DOCX exports.
- Optional OpenAI continuity analysis: set AI_API_KEY and AI_MODEL on the backend. Explicit user consent required. Findings are advisory. Set AI_DAILY_LIMIT to limit per-user calls.

## Structure
frontend/src: React Router workspace, API client, draft storage and styling.
backend/src: Express API, MongoDB models, security, export/AI integration and configuration.
Run npm test for the word-count unit test.

## Known limitations / release gates
This is an integrated MVP, not a verified production release. It uses JavaScript and plain text rather than the previously proposed TypeScript and Tiptap, and character relationships are descriptive text. Chapter ordering is append-only; chapter editing/deletion endpoints are available but not exposed in the UI. Timeline, document uploads, full text search, AI history, automated revisions and advanced rich text are deferred. Project deletion is logical (data remains stored); implement verified physical cleanup and retention policy before release. Concurrent deletion/linking and chapter creation require transactional lifecycle coordination; current checks are not sufficient for hostile concurrency. Local drafts remain on device; shared-device cleanup and multi-tab coordination are pending. Refresh reuse detection and cross-tab refresh coordination, global AI spending caps, pagination, export snapshot consistency, Unicode PDF fonts, consistent API contracts, monitoring, dependency lockfile and comprehensive tests are pending. Do not use for confidential production manuscripts until these are resolved. No live hosting is configured.

## Development log
Initial integrated implementation generated with ChatGPT from the requirements and architecture review in the project conversation. Human review, installation, compilation, database and browser tests are required. No claim of completed testing is made.

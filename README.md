# StoryForge

A web-based writing and worldbuilding workspace for fiction writers. StoryForge brings manuscripts, fictional characters, locations, canonical notes and AI-assisted continuity review into one private project workspace.

**Status:** Integrated JavaScript MVP; local Windows installation and DOCX upload reported working; verification is ongoing. This is not a production-certified release.

## Features
- User registration, login, logout and JWT sessions.
- Project, chapter and scene management.
- Character and location databases and worldbuilding notes.
- Plain-text scene editor, live word count, debounced version-aware autosave and local draft recovery.
- Scene linking and manual revision snapshots.
- Professional PDF export with cover, ordered chapters, scene separators and page numbers; editable DOCX export.
- Free offline character continuity checking and optional OpenAI analysis.

The writer dashboard now includes aggregate statistics, recent activity, project search and optional word goals. Structured relationship links, optional document import and continuity history/review are now included in source. Document imports are disabled by default; see [setup](docs/document-import-setup.md). Rich-text editing and comprehensive timeline checking remain planned. See [implementation status](docs/implementation-status.md).

## Architecture summary
React SPA → Axios REST client → Express API → MongoDB via Mongoose. JWT access tokens remain in browser memory; rotating refresh cookies restore sessions. Project ownership is checked on the server. PDFKit and docx generate exports. The OpenAI adapter receives selected scene content and linked references only after consent. AI findings are advisory.

## Technology stack
| Layer | Technology |
|---|---|
| Frontend | React, React Router, Vite, Axios |
| Backend | Node.js, Express, Zod |
| Database | MongoDB, Mongoose |
| Authentication | JWT, Argon2id, HttpOnly refresh cookies |
| Draft recovery | IndexedDB |
| Export | PDFKit, docx |
| AI | OpenAI API, configurable model |

## Installation
Prerequisites: Node.js 22 LTS or newer supported LTS, npm, running MongoDB, Git. Optional OpenAI API credentials.

```sh
git clone https://github.com/prai1234/StoryForge.git
cd StoryForge
git switch main
npm install
```

On Windows PowerShell, use `npm.cmd install`, `npm.cmd run dev` and `npm.cmd test` if script execution is blocked.

Copy backend/.env.example to backend/.env (PowerShell: `Copy-Item backend/.env.example backend/.env`; Unix: `cp backend/.env.example backend/.env`).

Generate a secret:
```sh
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```
Set JWT_ACCESS_SECRET to the generated value, MONGODB_URI to your database, and CLIENT_ORIGIN=http://localhost:5173. Never commit .env. For optional AI, set AI_API_KEY and AI_MODEL to a supported model and AI_DAILY_LIMIT to a reasonable quota.

```sh
npm run dev
```
Open http://localhost:5173. API listens on port 5000. Health endpoint: http://localhost:5000/api/v1/health.

## Usage
1. Register and sign in.
2. Create a project, chapter and scene.
3. Write in the scene editor and confirm the save status.
4. Add character, location and worldbuilding profiles.
5. Link references to a scene.
6. Save a revision or run optional continuity analysis after consenting to external processing.
7. Review potential contradictions and decide whether to edit.
8. Export the saved manuscript to PDF or Word.

## AI models and tools used
ChatGPT assisted with requirements, architecture, prompts, code generation, design review and QA planning. GitHub provides source control and review. The application uses a configurable OpenAI model for continuity analysis; no fixed model or successful live evaluation is claimed. Record additional models/tools actually used and their screenshots in the AI interaction log before academic submission.

## AI engineering analysis
Prompt engineering separates instructions from untrusted manuscript data and requests structured findings. Context engineering selects scene-linked facts rather than transmitting the entire project. Specification engineering defines version checks, ownership rules and API contracts. Loop engineering consists of generating changes, reviewing them, testing and correcting defects; the verification loop remains incomplete. AI output is validated and never directly edits manuscripts. Proposed evaluation uses labeled cases and precision/recall/F1 targets of 80% or better; actual measurements are pending.

## Engineering reflection
A modular monolith minimizes operational complexity for the MVP. JavaScript and plain-text editing were selected for the integrated implementation instead of the earlier TypeScript/Tiptap proposal. MongoDB accommodates evolving fictional profiles, but cross-collection integrity requires coordinated transactions. Autosave and draft recovery reduce data-loss risk while introducing concurrency and privacy concerns. Generated code is not evidence of correctness; installation, integration, security and browser testing are release gates.

## Supporting documentation
- [Requirements and architecture baseline](docs/design-baseline.md)
- [API and data design](docs/api-design.md)
- [Document upload design](docs/document-upload-design.md)
- [Continuity checker design](docs/continuity-checker-design.md)
- [Writer dashboard design](docs/writer-dashboard-design.md)
- [QA testing strategy](docs/qa/testing-strategy.md)
- [Security assessment](docs/qa/security-assessment.md)
- [Implementation status and release gates](docs/implementation-status.md)
- [AI engineering log template](docs/ai-engineering-log.md)

## Testing
```sh
npm test
npm run build
```
The suite includes word-count, dashboard, PDF organization, upload validation and continuity evidence/freshness tests. GitHub Actions runs installation, tests, frontend build, dependency audit and parser syntax checks; check Actions for actual results. A local Windows run reported 22 passing tests before the optional-goal regression fix; registration, project creation and DOCX upload were subsequently reported working. Full database, browser, AI accuracy, security and performance verification remains pending. Do not use confidential production manuscripts until release gates pass.

## Future improvements
Rich-text editing, structured relationships, secure document imports, writing goals, analysis history, explicit timeline events, global AI cost caps, replay detection, transactional lifecycle coordination, consistent export snapshots, Unicode fonts, backups, CI and monitoring.

## Deployment
No live deployment is configured. For a production-like staging environment build the frontend, set NODE_ENV=production and CLIENT_ORIGIN to the HTTPS origin, run npm start behind a TLS reverse proxy and restrict database access. Do not expose an unverified build to public users.


## Free offline continuity checking
The default Check continuity (free) action uses local deterministic rules for explicit linked-character ages, eye colors and hair colors. Save the scene and links first. No API key, billing, external request or AI quota is used. Findings quote scene evidence and are saved with the existing history and review states. Optional OpenAI check is separate and requires explicit consent and configured credentials. Local rules do not infer chronology, complex coreference, arbitrary colors or general story logic; findings are advisory and absence of findings is not proof of consistency. The older client consent-only API request still explicitly selects external processing for compatibility. New automated tests and browser integration require verification before merge.

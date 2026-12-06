# StoryForge

A web-based writing and worldbuilding workspace for fiction writers. StoryForge brings manuscripts, fictional characters, locations, canonical notes and AI-assisted continuity review into one private project workspace.

**Status:** Integrated JavaScript MVP; local Windows installation and DOCX upload reported working; verification is ongoing. This is not a production-certified release.

## Project overview
**Course:** Final Project — AI-Assisted Software Engineering. StoryForge is a functional local web MVP built through iterative AI collaboration and human-led verification. The no-cost continuity checker is the default.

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
6. Save a revision and run Check continuity (free). Select optional OpenAI check only if configured and consented to.
7. Review potential contradictions and decide whether to edit.
8. Export the saved manuscript to PDF or Word.

## AI models and tools used
| Tool or model | Role and evidence |
|---|---|
| ChatGPT | Planning, requirements, architecture, UI, code generation, debugging, documentation and testing guidance. Exact historical model labels require the original prompt captures. |
| ChatGPT GitHub connector | Inspected source and logs, created reviewable commits and pull requests. |
| GitHub Actions / node:test | Independent automated verification, not an AI model. |
| OpenAI API adapter | Optional runtime feature; live use intentionally declined because of billing. Not counted as a model actually used. |
| Local rules | Deterministic free continuity checks, not an AI model. |

**Evidence gap:** the project record does not establish use of a second distinct AI model. The student must conduct and capture a genuine independent second-model review before claiming that rubric requirement is met.

## AI engineering analysis
- **Prompt engineering:** specify the feature, constraints, expected outputs, validation and acceptance tests; vague error reports were less effective than actual terminal logs.
- **Context engineering:** use existing modules, API/data contracts, screenshots, stack traces and CI logs; keep source and design synchronized.
- **Specification engineering:** define optional goal semantics, project ownership, content versions, bounded document processing and exact evidence requirements.
- **Loop engineering:** plan, implement, run, inspect, revise and verify. PR 1 integrated the MVP; PR 2 added imports, history and CI; PR 3 delivered offline checking. The student installed dependencies, reproduced issues, supplied evidence and merged changes.
- **Critical evaluation:** AI initially misdiagnosed a project creation failure as a dashboard issue and supplied a replacement. Actual logs revealed the null writing goal validator. The source fix retained the original aggregate dashboard. A high-severity Zod audit finding persisted despite 24 passing tests; upgrading the dependency and adding compatibility tests addressed it without suppressing the audit. The student rejected paid API billing, so free local rules replaced external analysis as the default.
- **Tradeoffs:** plain text and JavaScript instead of the proposed rich-text/TypeScript architecture; synchronous bounded document worker instead of durable jobs; deterministic rules instead of broad semantic analysis. These choices reduce complexity and cost but limit capabilities.

## Engineering reflection
Retrospective draft for student review: Without AI, I would first define scope and acceptance tests, research the stack, implement vertical slices, then perform manual and automated verification. AI accelerated design exploration, scaffolding, debugging and documentation, but generated code and confident diagnoses were not proof of correctness. I learned to insist on real logs, preserve security checks, protect private configuration, maintain source control and verify results before accepting changes. My decision to avoid paid API billing changed the design and produced a working offline alternative. The sample test demonstrates three explicit contradictions, not universal story understanding. I would improve reproducible installs, integration coverage and evidence collection from the first prompt. See the engineering log for the documented iterations; review this reflection in your own words before submission.

## Supporting documentation
- [Requirements and architecture baseline](docs/design-baseline.md)
- [API and data design](docs/api-design.md)
- [Document upload design](docs/document-upload-design.md)
- [Continuity checker design](docs/continuity-checker-design.md)
- [Writer dashboard design](docs/writer-dashboard-design.md)
- [QA testing strategy](docs/qa/testing-strategy.md)
- [Security assessment](docs/qa/security-assessment.md)
- [Implementation status and release gates](docs/implementation-status.md)
- [AI engineering log](docs/ai-engineering-log.md)
- [Project plan and personas](docs/project-plan.md)
- [Requirements and user story traceability](docs/requirements-traceability.md)
- [AI coding context](AGENTS.md)
- [Verified test results](docs/qa/verification-results.md)
- [Screenshot evidence index](screenshots/README.md)
- [Submission checklist](docs/submission-checklist.md)

## Testing
```sh
npm test
npm run build
```
The suite includes word-count, dashboard, PDF organization, upload validation and continuity evidence/freshness tests. GitHub Actions runs installation, tests, frontend build, dependency audit and parser syntax checks; check Actions for actual results. [GitHub Actions run 47698927203](https://github.com/prai1234/StoryForge/actions/runs/47698927203) verified 31 passing tests, frontend build, zero audit findings at the time and Python syntax check. Local screenshots demonstrate registration/login, project and scene editing, character and location display, PDF/DOCX extraction and note import, revision history and three seeded offline continuity contradictions. Full database, browser, AI accuracy, security and performance verification remains pending. Do not use confidential production manuscripts until release gates pass.

## Future improvements
Rich-text editing, explicit timeline events, true monetary AI budget, refresh replay defense, transactional lifecycle coordination, consistent export snapshots, Unicode fonts, durable document jobs, lockfile, backups and monitoring.

## Deployment
No live deployment is configured. For a production-like staging environment build the frontend, set NODE_ENV=production and CLIENT_ORIGIN to the HTTPS origin, run npm start behind a TLS reverse proxy and restrict database access. Do not expose an unverified build to public users.


## Free offline continuity checking
The default Check continuity (free) action uses local deterministic rules for explicit linked-character ages, eye colors and hair colors. Save the scene and links first. No API key, billing, external request or AI quota is used. Findings quote scene evidence and are saved with the existing history and review states. Optional OpenAI check is separate and requires explicit consent and configured credentials. Local rules do not infer chronology, complex coreference, arbitrary colors or general story logic; findings are advisory and absence of findings is not proof of consistency. The older client consent-only API request still explicitly selects external processing for compatibility. PR 3 merged after green CI; local browser smoke evidence confirms all three seeded mismatches. Broader accuracy and integration remain unverified.

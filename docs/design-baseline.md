# Requirements and architecture baseline
Status: design specification, not a claim of implementation.

## Objective
Provide a private writing workspace for fiction writers, including project CRUD, chapter/scene hierarchy, character/location profiles, worldbuilding notes, scene references, autosave, export and advisory AI continuity checking.

## Functional requirements
Authentication: register, login, revoke sessions; enforce user ownership. Projects: create, edit, list, delete. Manuscript: chapter and scene CRUD, deterministic ordering, word counts, save acknowledgment, recovery, conflict detection. Profiles: required name, optional age/appearance/personality/relationships/notes; locations name/region/description/culture/notes. Notes: categorized, canon opt-in. References: same-project IDs, duplicate prevention, cleanup. Documents: PDF/DOCX/TXT extraction, review and approved notes. Exports: ordered chapters/scenes, cover, paragraphs, PDF/DOCX. AI: explicit consent, selected context, verified evidence, no automatic writes, review and freshness.

## Architecture
React/Router/Axios → Express modular monolith → MongoDB. JWT access token (15 min) and hashed rotating refresh token (7 days). Argon2id passwords. Private storage and restricted parser worker for uploads. Provider-independent AI adapter planned; synchronous OpenAI MVP. Plain-text content currently; Tiptap JSON and TypeScript proposed, not implemented. Use atomic content/reference versions, idempotent operation IDs and scoped IndexedDB recovery. Coordinate parent deletion and child writes using transactions and lifecycle guards.

## Quality targets
95% standard non-AI requests under 500 ms at 10 concurrent users; dashboard 3 s; autosave starts within 2 s and acknowledges within 5 s under normal network; AI and 50k-word exports within 30 s. WCAG 2.2 AA target. AI precision and recall each ≥80%, zero accepted fabricated evidence. Critical security/data-loss tests must pass. Proposed targets, not measured.

## UI
Warm parchment background #F5F2EB, ivory panels #FFFDF8, bronze #765A35, charcoal #292722. Dashboard → project workspace with chapter tree, editor and reference controls. Show saved/unsaved/saving/conflict states and accessible errors. Desktop first, responsive mobile layout, keyboard navigation.

## Engineering standards
ES modules, strict validation, explicit ownership, bounded queries, no secrets or manuscripts in logs, conventional commits, reviewable changes, unit/integration/E2E tests. Maintain a requirements-to-test mapping. Future TypeScript strict mode and OpenAPI contract. Use npm lockfile and CI. 

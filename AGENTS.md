# StoryForge engineering context
Retrospective consolidation of design constraints used in the project; this file was created for submission, not claimed to have existed during every earlier prompt.
- Use the current JavaScript React/Express/Mongoose architecture, not the earlier TypeScript/Tiptap proposal. Inspect existing contracts before editing.
- Preserve owner/project scope, strict validation, versions, idempotency and advisory review. Never remove scanner checks or weaken the audit to pass CI.
- Local rules are default; external analysis must be explicitly selected and consented to. Do not require billing, transmit private data unnecessarily or claim deterministic rules are an LLM.
- Never commit .env, secrets, personal data, private documents or raw databases. Use synthetic fixtures.
- Prefer small commits, reviewable PRs, regression tests and evidence; distinguish design targets from measurements. Test failures should guide fixes, not be hidden.
- Preserve local user changes; stash/backup before switching branches, never force reset without authorization.
- See docs/design-baseline.md, docs/api-design.md, docs/qa/security-assessment.md and docs/requirements-traceability.md.

# Requirements and acceptance matrix
Design personas and user stories are reconstructed from project scope; they are not claims of user interviews.
| ID | User story / acceptance criterion | Evidence/status |
|---|---|---|
| FR01 | As a writer I register/login and access my own workspace | local login observed; isolation tests pending |
| FR02 | Create a project with blank or integer writing goal; invalid goals rejected | local creation; regression tests in PR 2 |
| FR03 | Organize chapters/scenes; saved content and counts visible | local editor screenshot; full CRUD tests pending |
| FR04 | Maintain characters including appearance, age, relationships | saved profile screenshot; structured links not manually verified |
| FR05 | Maintain searchable location profiles | saved profile screenshot; search/edit/delete pending |
| FR06 | Maintain notes with optional established canon | imported notes show true/false |
| FR07 | Link relevant profiles to scenes | selection UI and local continuity result |
| FR08 | Import bounded PDF/DOCX/TXT with malware scan, preview, approved note | PDF/DOCX observed; TXT and malicious fixtures pending |
| FR09 | Export ordered PDF and DOCX | PDF helper tests; exported manuscript round-trip observed; DOCX export pending |
| FR10 | Save and inspect revisions | local revision list; restore not verified |
| FR11 | Check explicit age/eye/hair contradictions without billing | 3/3 seeded contradictions observed; no general accuracy claim |
| FR12 | Persist advisory findings, review and stale status | visible findings/review controls; persistence/review transitions pending manual test |
| FR13 | Optional external analysis with consent | code present; live API deliberately not tested |
| FR14 | Dashboard aggregate stats, search and goal | unit tests; browser totals not independently verified |
| NFR01 | Private project ownership, strict validation, session security | design/code; penetration and cross-user tests pending |
| NFR02 | Bounded upload/analysis, resource limits, no external local-rule calls | code; oversized rejection observed; stress tests pending |
| NFR03 | Accessibility, responsiveness and performance targets | proposed in design baseline; not measured |
| NFR04 | Maintainability and reproducible builds | modular source, CI 31 tests; lockfile still pending |
| NFR05 | No compulsory paid API | local offline mode demonstrated |
See [design baseline](design-baseline.md), [manual verification](qa/verification-results.md), [security](qa/security-assessment.md) and [testing strategy](qa/testing-strategy.md).

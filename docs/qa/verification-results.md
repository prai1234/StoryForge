# Verification results — 2026-12-06
## Automated evidence
[PR 3 CI run 47698927203](https://github.com/prai1234/StoryForge/actions/runs/47698927203), head 71328f2: 31 tests, 31 pass, 0 fail; frontend build successful; npm audit found 0 vulnerabilities at that run; Python parser syntax check completed. PR 3 merged as a2c167b. Earlier local suite: 22 passes. PR 2 commit c1e2e706 had 24/24 passing tests but failed audit for Zod GHSA-mrhx-c7xc-m3w5; upgraded to 4.6.7 and added compatibility tests. See [PR 2](https://github.com/prai1234/StoryForge/pull/2) and [PR 3](https://github.com/prai1234/StoryForge/pull/3). Audit is a point-in-time result, not a security certification.
## Manual Windows smoke evidence
| Case | Observed outcome |
|---|---|
| Login/project | Dashboard greeting and project workspace visible |
| Blank goal defect | Mongoose validator rejected null; fixed in source, regression tests passed |
| Scene editor | Saved indicator and text/counts visible |
| Character/location | Saved profile fields visible |
| Docker/ClamAV | hello-world ran; ClamAV 1.5.5 signatures tested; extractor image built |
| DOCX/PDF | Both listed as extracted; preview and imported notes visible |
| Canon | imported notes display true and false |
| Oversize | textbook rejected with request entity too large; exact file size not measured |
| Revision history | three saved revisions visible |
| Offline continuity | saved version 3 displayed age 209 vs 20, eyes red vs blue, hair gray vs black; 3/3 seeded contradictions found |
| Git synchronization | local modifications stashed; main fetched; updated browser interface observed |
## Not verified
Corrected scene browser negative test was requested but no screenshot/result supplied; matching-fact unit test passed in CI. TXT upload, DOCX export, revision restore, review state transitions, full CRUD, two-user access, malicious upload/worker failures, concurrency, performance, accessibility, UAT, broad rule accuracy and external API live analysis remain pending or untested. No production deployment.
## Evidence
See [screenshots index](../../screenshots/README.md) for file names and upload status. Screenshots from user testing are authentic but not a substitute for all AI prompt captures. Avoid publishing secrets.

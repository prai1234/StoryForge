# Project plan — StoryForge
## Purpose and scope
A local-first web workspace for fiction writers to organize a manuscript and story facts, import reference text, export manuscripts, and review potential contradictions. The academic deliverable is a functional local MVP, source, reproducible setup, tests and honest AI workflow evidence, not a hosted production service.
## Stakeholders and personas
- Novelist: writes long fiction, wants chapters/scenes, autosave and export.
- Worldbuilder: manages character attributes, locations, lore and canonical references.
- Budget-conscious student writer: wants local continuity feedback without an API account or recurring cost.
- Instructor/reviewer: needs reproducible installation, traceable decisions and genuine test evidence.
These are design personas, not interviewed users.
## Constraints and assumptions
Windows development with PowerShell, Node/npm, MongoDB, browser; optional uploads need Docker Desktop, WSL/Virtual Machine Platform and ClamAV. No paid API required. Single-owner projects, plain-text editor, English-oriented rules, bounded document/analysis inputs. Do not publish credentials or private manuscripts.
## Work breakdown and milestones
| Phase | Deliverables | Actual milestone |
|---|---|---|
| Planning | scope, risks, milestones | initial planning artifacts |
| Requirements | FR/NFR, personas, stories | design baseline and requirements traceability |
| Design | architecture, API, UI, security | baseline and module design documents |
| Implementation | MVP, dashboard, exports | PR 1 |
| Integration | documents, links, history, CI | PR 2 |
| Verification/refinement | Windows setup, optional goal regression, audit remediation | PR 2 |
| Scope adjustment | free rule checker, optional external mode | PR 3 |
| Submission | README, context, test evidence, screenshots | final documentation; prompt archive still required |
## Risks and responses
Data loss: version-aware writes, local recovery, revisions; test races before production. Unauthorized access: scoped queries and strict validation; test two users. Malicious uploads: fail closed, scan and isolated bounded worker. Dependency flaws: blocking audit and migration tests. AI errors: exact evidence and review; no automatic manuscript changes. Cost: local rules default. Schedule/scope: prioritize working vertical slices over rich-text/timeline features. Reproducibility: document setup; verified lockfile still needed. Evidence loss: maintain prompt archive with secret redaction.
## Definition of done
Local install and demonstrable core workflows; automated CI green; documented limitations, manual test evidence and source in public repository. Academic rubric additionally requires authentic prompt screenshots and evidence of more than one AI model/tool. Do not confuse academic MVP with production readiness.

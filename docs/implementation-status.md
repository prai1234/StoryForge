# Implementation status and release gates
Baseline commit ab851a0411d86fa08859efc89e3f359042809d21 contains integrated JavaScript MVP. Source is not equivalent to tested behavior.
Existing: auth, project CRUD, chapters/scenes, profiles, notes, scene references, autosave and IndexedDB drafts, manual revisions, basic PDF/DOCX export, optional synchronous AI. 
Planned or separately generated, not assumed integrated: structured character relationships, enhanced location/scene packages, professional PDF renderer, secure document upload, expanded AI history and budget, writer dashboard statistics. These must be reconciled with existing API contracts and models before replacing live modules. 
Release gates: dependency lockfile, install/build/test, MongoDB/browser tests, transactional deletion/linking, refresh replay/cross-tab coordination, local draft privacy, global AI cap, export snapshot and Unicode font handling, pagination, backups, monitoring, secure document processing, accessibility and UAT, AI accuracy. No live hosting or verified production readiness.

Dashboard upgrade: aggregate statistics and optional writing goals integrated; search covers up to 100 recent projects. Full pagination, resume position and historical activity are still planned. Unit test source added, execution pending. Deletion activity may not be reflected by remaining resource timestamps.

Professional PDF renderer integrated on both PDF routes; Word export preserved. Eight helper tests added; execution and visual PDF verification pending. Latin standard fonts default, optional trusted PDF_FONT_REGULAR/PDF_FONT_BOLD paths. No consistent multi-document snapshot yet; author byline optional and not exposed in project form.

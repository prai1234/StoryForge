# AI-assisted engineering log
Retrospective from the project conversation and Git history. This is a summary, not a verbatim prompt transcript. Exact earlier model labels and prompt screenshots must be supplied by the student from the original chats.
| Phase | Prompt intent / interaction | AI output and human decision | Evidence |
|---|---|---|---|
| Planning | Define a fiction writing workspace and scope | requirements, design baseline, feature breakdown; prioritize integrated MVP | docs/project-plan.md |
| Requirements | Ask for functional/nonfunctional requirements and workflow | personas/stories/constraints consolidated; distinguish measured vs target | docs/requirements-traceability.md |
| Design | Request architecture, API, UI, secure upload and continuity design | modular React/Express/MongoDB; earlier TS/Tiptap deferred | docs/design-baseline.md; PR 1 |
| Implementation | Integrate source and improve dashboard, exports, links and imports | iterative commits and PR review rather than isolated code packages | PR 1, PR 2 |
| Debugging | Report server operation failed and provide source/logs | AI initially guessed aggregation failure and suggested replacement dashboard; actual log showed null goal validation; corrected model, retained aggregate dashboard in repo | c1e2e706 |
| Setup | Report Docker and ClamAV errors with terminal output | user enabled Virtual Machine Platform, installed scanner, downloaded signatures and built restricted worker; confirmed DOCX/PDF | Windows setup guide |
| CI | Send failed checks screenshot | logs showed 24 tests passed but audit failed; upgraded Zod instead of disabling audit | 8a847523, PR 2 |
| Evaluation | Test actual UI, import notes, link profiles and save revisions | screenshots demonstrated local features; incomplete tests not called passing | docs/qa/verification-results.md |
| Cost decision | User: "skip this i dont want to give my bill" | rejected paid API setup; chose free deterministic offline rules | PR 3 |
| Iteration | User: "do it" | implemented free checker, explicit optional external mode, empty-history fix, five unit tests | PR 3 |
| Verification | User supplied live continuity screenshot | 3/3 seeded mismatches with evidence, no external service | CI run 47698927203 and screenshot |
## Prompting and orchestration
Structured prompts specify feature, stack, contracts, constraints and expected outputs. Context engineering uses actual source/logs/screenshots rather than guessing. Spec engineering converts behavior into version/ownership/validation rules and acceptance criteria. Loop engineering: propose → implement → run → inspect failure → correct → test → merge. Model selection: ChatGPT used for engineering collaboration; GitHub connector for repository operations; Actions for independent verification. These tools do not establish use of two distinct AI models. Optional OpenAI runtime adapter was not used live; offline rules are not a model.
## Critical reflection
Useful: rapid design drafts, scaffolding, test creation, interpreting CI and installation errors. Weak: premature diagnosis, generic error messages, initially treating optional input as required, assuming local functionality from source alone. User supplied logs and screenshots, chose no-billing requirement and merged reviewed changes. Without AI, implement vertical slices from requirements, consult docs, write tests first, then manual smoke test. AI accelerated drafting but increased need for consistency checks and verification. Do not claim all prompts or models captured until authentic evidence is added.

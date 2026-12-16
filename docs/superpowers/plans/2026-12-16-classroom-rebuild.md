# Classroom rebuild: integration plan

1. Astra UI: update the real app entry, syllabus, lesson workflow, practice/assessment pages and resume. Preserve legacy hashes; test desktop/mobile and language switching.
2. Theory: enrich every workbook section in all three languages, keeping existing module and section order. Verify coverage and support references.
3. Practice: add new authored tasks and Git practice. Keep each task's public fixture consistent with the first server case. Never expose hidden cases through static routes.
4. Assessment: add new applied module and final questions with feedback and unique IDs. Keep old items available for existing queues and attempts; test retry behavior.
5. Integration: keep immutable legacy course assets, add a browser data assembly layer and explicit server routes; verify that the public view includes new records and legacy states still load.
6. Final QA: node suite, Java 21 smoke, real browser learner flow and old draft/progress, desktop/mobile, public repo changes by scoped commits. Clearly report checks not performed.

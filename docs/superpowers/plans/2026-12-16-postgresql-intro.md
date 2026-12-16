# PostgreSQL Module 02 implementation plan

> **For agentic workers:** use test-driven development, isolated worktree and verification before completion.

**Goal:** Teach a Windows beginner to identify and connect PostgreSQL 18 clients and build a first synthetic, local database without requiring an installation to learn.

**Architecture:** Preserve all Module 01 routes and persisted IDs. Add one route family plus a second instance of the same module view, with optional learner-run workshop steps and a distinct quiz/checkpoint. Never send DDL, host settings, or notes to the existing SQL API.

**Tech Stack:** Vanilla JS/Node 22, existing browser storage, pinned disposable PostgreSQL 18 and Java 21.

**Spec:** Module 02 only. Windows installation, client/server and connection troubleshooting, database/schema/table, local example and verification. RU/KK/EN.

## Tasks

- [x] Establish route, transition, local workshop draft and independent checkpoint failing regressions.
- [x] Author the new module and primary reference map, with course-only Windows screenshots omitted where not verified.
- [x] Reuse SQL module renderer and append registry entries. Completion and suggestions are evidence-based, not navigation gates.
- [x] Run the authored SQL sequence through a dedicated disposable PostgreSQL 18 test. Keep all learner API boundaries unchanged.
- [x] Verify on Edge at 320/390/1440 and all languages, including older links and backups.
- Validate the committed candidate and main through the existing Java 21/PostgreSQL 18 Actions workflow; preserve the loopback origin and verify the live site.

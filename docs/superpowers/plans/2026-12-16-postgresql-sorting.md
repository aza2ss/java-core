
# Module 06: PostgreSQL sorting and result limits

## Scope

Teach ORDER BY with a direction for each key, explicit NULL placement, a
unique tie-breaker within a fixed dataset, and LIMIT/OFFSET pagination.
Do not promise consistency between requests if rows change. Publish only
Module 06 and preserve the existing one-panel Overview and all prior IDs.

Use a separate task-scoped synthetic clients fixture, without changing the
original fixture or previous parsers. A shared general-purpose SQL console
would expose operations beyond the lesson. This module instead parses a
finite projection and its ordering/page clauses, compiles known fields
and bounded integer parameters, and executes read-only on local pinned
PostgreSQL 18. Tests verify sequence only where the problem requires it.
The last exercise must start blank. No deploy, DDL, new module or external
database connection.

## Work and gates

1. Content: seven RU/KK/EN lessons, reference first and plain explanation
   on demand, worked outputs, six scaffolded tasks and one independent
   task, short in-lesson questions plus a distinct retryable checkpoint.
   Use PostgreSQL 18 [sort](https://www.postgresql.org/docs/18/queries-order.html),
   [limits](https://www.postgresql.org/docs/18/queries-limit.html),
   [tutorial](https://www.postgresql.org/docs/18/tutorial-select.html),
   and [snapshot semantics](https://www.postgresql.org/docs/18/transaction-iso.html).
2. Grader: separate opt-in based on the seven task IDs. Compare actual
   PostgreSQL row sequences and column labels on two tiny datasets with
   ties, repeated names and NULL; accept equivalent sorts and aliases.
   Teach and document the training cap of 32. Preserve prior unordered
   grading and the current endpoint/role/memory/time/response boundaries.
3. Integration: a failing, then passing routing test; add the catalogue
   entry and separate marker, next/back navigation, correct localized editor
   feedback, dynamic Overview counts and prior backup isolation.
4. Verify authored SQL examples on PostgreSQL; run the serial built-in
   Java 21 and PostgreSQL 18 suite. Use disposable Edge for real grading,
   old history/backup and viewport smoke and request independent Edge QA.
   Push candidate after checks; fast-forward main only after candidate
   Actions pass. Verify main Actions, original loopback origin and unchanged tag.

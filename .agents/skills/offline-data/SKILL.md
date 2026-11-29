---
name: offline-data
description: Work on IndexedDB, SQLite, repositories, migrations, backups, offline consistency and future sync.
---

# offline-data

Use local persistence first; transaction completion is required before success. Validate shape, schema version, IDs, foreign keys, numbers and dates. Preserve historical administrations and archived pets. A schema upgrade must have a migration and rollback/recovery plan. Add corruption, invalid import, duplicate, and restart tests. Current snapshot store is single-writer only: implement revision checks/transactions before multi-tab or sync. Encrypt exports only with reviewed primitives and explicit key recovery guidance. Do not silently drop records.

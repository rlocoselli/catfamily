# Deploy CatFamily + PostgreSQL

Compose starts three containers automatically: unprivileged Nginx (web, port 8080), a Node 24 API and PostgreSQL 17. API and database have no published host ports. PostgreSQL uses a named persistent volume. Startup waits for database/API health; the API applies additive schema migrations transactionally under an advisory lock.

## Start

With Node 22+, Docker Engine and Compose installed:

```sh
node tools/setup-deployment.mjs
CATFAMILY_PORT=8081 docker compose up -d --build --wait
```

The setup command generates separate random administrator and application database passwords in ignored `.env`, preserves existing configuration, and never prints the password. Keep `.env` with the deployment. Do not change a password for an existing volume without rotating the database role password too.

Open **http://127.0.0.1:8081/apps/web/**. The default host port is 8080 if CATFAMILY_PORT is omitted. Use an HTTPS reverse proxy for public hosting; preserve `/apps/web/`, `/packages/`, `/assets/` and `/api/`. Compose binds the web port to loopback. Adjust networking when your proxy runs in a separate container. Offline/install features require HTTPS except on localhost.

## Activate automatic database backup

1. Open **Perfil → Backup PostgreSQL → Ativar backup automático**. This explicitly consents to sending all local records to this server.
2. Save the **recovery key** using the app's button. It grants full access to this backup; store it separately and privately. It is not the PostgreSQL password.
3. Future local saves queue a backup automatically. The queue persists through reloads; it retries on startup, reconnect, returning to the app, new saves or “Tentar novamente”. Offline records remain usable.
4. To recover on another browser, paste the key in Perfil and choose “Restaurar do servidor”. Confirmation explicitly replaces local data: export the local JSON first.

No personal data is uploaded or fetched until a user enables backup or explicitly asks to restore. Each generated 256-bit key owns a separate backup namespace; only its hash is stored as the authorization identifier on the server. Keys are stored in IndexedDB separately from exported records and are never embedded in the app bundle or logged. Losing the key means losing app-level access to that server backup. This is capability-based device backup, not family accounts or automatic multi-device merging.

Conflicting remote revisions return HTTP 409. The app retains its local data and pending backup and asks for explicit recovery; it does not merge medication administrations or overwrite another version. Interrupted requests retain idempotency keys for retries. A new local edit after an upload committed but its response was lost can require explicit conflict recovery. Snapshots are append-only; monitor database space and establish your retention policy. Requests are limited to 20 MB and rate-limited. Disabling uploads keeps local records and existing server snapshots; an already-sent request may complete.

## Operations

```sh
docker compose ps
docker compose logs --tail=50
curl --fail http://127.0.0.1:8081/api/health
docker compose down
```

`docker compose down` preserves the database volume. **Do not use `down -v` unless you intend to delete server backups.** Browser data is independent of the container. Changing origin (host/scheme/port) creates separate browser storage; export JSON before moving and restore on the new origin, or use the saved recovery key. Do not clear browser data or send `Clear-Site-Data` during deployment.

Create a database backup without writing personal records into logs:

```sh
umask 077
docker compose exec -T db pg_dump -U postgres -d catfamily -Fc > catfamily.dump
```

Keep database backups encrypted/off-host according to your needs. Server snapshots are not encrypted at rest by the app; use protected host storage and HTTPS. Recovery key files and dumps must not be committed. Database restores should be performed on a separate instance and verified before switching the application. Web/API containers run without root and with a read-only root filesystem; PostgreSQL owns its writable data volume. On a new volume, the init script creates the separate `catfamily_app` database owner without superuser/role-management privileges. The API receives only that application password, never the administrator password.

Nginx bypasses the offline cache for API requests and uses revalidation for shell files. The browser service worker never caches `/api/`. The database is not accessible directly from the browser. No production credential is shipped. Base image tags are moving maintenance tags; pin tested digests for immutable releases.

## Validation

```sh
npm ci
npm run check
npm test
npm run build
CATFAMILY_URL=http://127.0.0.1:8081 npm run test:integration
```

The integration suite creates synthetic records in isolated browser profiles/namespaces. GitHub Actions starts the actual Compose stack, checks authorization, isolation, idempotency, concurrent writes, opt-in, offline queue recovery, browser restoration, and PostgreSQL/API restart persistence. See `docs/STATUS.md` for observed results. No production deployment or registry publication runs automatically.

# Deploy CatFamily with Docker

The image serves the current static PWA using unprivileged Nginx on port **8080**. The Node build stage runs syntax checks, unit/repository tests and the static build. No Node runtime, test dependencies, Git metadata, local records or secrets are shipped in the final image.

## Build and run

With Docker Engine and Compose installed:

```sh
docker build -t catfamily:local .
docker compose up -d --build
```

Open **http://127.0.0.1:8080/apps/web/**. The root URL redirects there. If port 8080 is already used by the Python preview:

```sh
CATFAMILY_PORT=8081 docker compose up -d --build
```

Check and stop:

```sh
docker compose ps
docker compose logs --tail=50
curl --fail http://127.0.0.1:8080/healthz
docker compose down
```

Without Compose:

```sh
docker run -d --name catfamily --restart unless-stopped \
  --read-only --tmpfs /tmp:rw,size=64m,mode=1777 \
  --cap-drop ALL --security-opt no-new-privileges:true \
  -p 127.0.0.1:8080:8080 catfamily:local
```

## Public hosting

Keep the same URL structure, including `/apps/web/`, `/packages/` and `/assets/`. Put an HTTPS reverse proxy or your platform's TLS endpoint in front of port 8080. Compose binds to loopback for a reverse proxy on the same host; adjust networking for a proxy in another container. PWA offline/install features require HTTPS except on localhost. The image has a health check at `/healthz` and runs as UID 101 with a read-only root filesystem and writable temporary space.

Personal records remain in the **browser's IndexedDB**, not in the container. No database volume is needed. Changing host, scheme, port or browser profile creates a different storage origin: export JSON from the old origin and restore it on the new origin. Container rebuilds do not back up browser records. Do not clear browser data or send a `Clear-Site-Data` response header during updates.

Serve HTML, scripts and service workers with revalidation; the included Nginx configuration sets `Cache-Control: no-cache`. The app's service worker maintains its own offline cache. Bump its cache version when changing the shell and reload after the updated worker activates.

Base images use moving major/stable tags for maintenance. Pin tested image digests in your deployment release process for immutable releases. This configuration prepares deployment; it does not deploy or publish an image automatically.

## Validation

GitHub Actions runs the web/mobile checks, builds the image and checks real container responses, headers, non-root user and unavailable Git metadata. Local validation results and any CI blockers are recorded in `docs/STATUS.md`.

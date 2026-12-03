# Deploy — ashgames.ir

Production stack for **THE ASHEN CROWN** (`تاج خاکستر`) on `https://ashgames.ir`.

All Docker lives under [`infra/`](../infra/): **nginx + app**. No host nginx required.

```text
User --HTTPS--> CDN --HTTP:80--> Docker nginx --proxy--> app:4000
```

CDN terminates TLS. Origin nginx must **not** redirect HTTP→HTTPS.

## Prerequisites

- Docker + Docker Compose
- DNS / CDN origin pointing at this server on **port 80**

## 1) Project on the server

```bash
cd /opt/ashen-crown   # or your path (e.g. ~/opt/ashen-crown)
cp .env.production.example .env.production
nano .env.production  # set a strong SESSION_SECRET
```

Quick integrity check before build:

```bash
ls package.json package-lock.json tsconfig.base.json docker-compose.yml
ls infra/Dockerfile infra/docker-compose.yml infra/nginx/default.conf
ls packages/shared/src/index.ts packages/game-engine/src/index.ts
ls apps/server/src/index.ts apps/web/index.html
```

## 2) Run the infra stack

If you previously ran the old single-container compose, remove it first (port 80 / name clash):

```bash
docker rm -f ashen-crown 2>/dev/null || true
docker compose down 2>/dev/null || true
```

```bash
docker compose --env-file .env.production up -d --build
curl http://127.0.0.1/health
```

Expected: `{ "ok": true, "service": "ashen-crown-server", ... }`

| Service | Container | Host port |
|---|---|---|
| nginx | `ashen-crown-nginx` | `80` |
| app | `ashen-crown-app` | internal only (`app:4000`) |

You do **not** need to open port 4000 on the public internet. CDN hits **:80**.

### If you see `connect() failed (111: Connection refused)`

nginx cannot reach the app. Check:

```bash
docker compose ps
docker logs --tail 100 ashen-crown-app
docker logs --tail 100 ashen-crown-nginx
curl -v http://127.0.0.1/health
```

## 3) SEO after go-live

1. Check `https://ashgames.ir/robots.txt` and `https://ashgames.ir/sitemap.xml`
2. Add the property in [Google Search Console](https://search.google.com/search-console)
3. Submit sitemap: `https://ashgames.ir/sitemap.xml`
4. Inspect `/` and `/rules`

Optional: replace `apps/web/public/og-cover.jpg` with a 1200×630 brand image and rebuild.

## 4) Updates

```bash
cd /opt/ashen-crown
# sync new files
docker compose --env-file .env.production up -d --build
```

## Notes

- Rooms are **in-memory**; container restart clears active rooms.
- CORS: `WEB_ORIGIN=https://ashgames.ir,https://www.ashgames.ir`
- Production client uses same-origin (`window.location.origin`) for API/WS.
- Optional host nginx sample (not used by default): [`deploy/nginx/ashgames.ir.conf`](nginx/ashgames.ir.conf)

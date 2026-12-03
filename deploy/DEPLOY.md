# Deploy — ashgames.ir

Production stack for **THE ASHEN CROWN** (`تاج خاکستر`) on `https://ashgames.ir`.

One Docker container serves the SPA + API + Socket.IO on port **4000**. Host nginx terminates TLS and proxies to that port.

## Prerequisites

- Docker + Docker Compose
- Host nginx
- DNS: `ashgames.ir` and `www.ashgames.ir` A records → server IP

## 1) Project on the server

```bash
cd /opt/ashen-crown   # or your path
cp .env.production.example .env.production
nano .env.production  # set a strong SESSION_SECRET
```

Quick integrity check before build:

```bash
ls package.json package-lock.json tsconfig.base.json Dockerfile docker-compose.yml
ls packages/shared/src/index.ts packages/game-engine/src/index.ts
ls apps/server/src/index.ts apps/web/index.html
```

## 2) Run with Docker

```bash
docker compose --env-file .env.production up -d --build
curl http://127.0.0.1:4000/health
```

Expected: `{ "ok": true, "service": "ashen-crown-server", ... }`

| Service | Container | Host port |
|---|---|---|
| Ashen Crown | `ashen-crown` | `4000` |

Prefer binding `4000` to localhost only in the firewall; public traffic should go through nginx `:443`.

## 3) nginx + SSL

Config file in repo: [`deploy/nginx/ashgames.ir.conf`](nginx/ashgames.ir.conf)

```bash
sudo cp deploy/nginx/ashgames.ir.conf /etc/nginx/sites-available/ashgames.ir
sudo ln -sf /etc/nginx/sites-available/ashgames.ir /etc/nginx/sites-enabled/
sudo nginx -t
sudo certbot --nginx -d ashgames.ir -d www.ashgames.ir
sudo systemctl reload nginx
```

Socket.IO needs WebSocket upgrade headers on `/socket.io/` (already in the sample config).

## 4) SEO after go-live

1. Check `https://ashgames.ir/robots.txt` and `https://ashgames.ir/sitemap.xml`
2. Add the property in [Google Search Console](https://search.google.com/search-console)
3. Submit sitemap: `https://ashgames.ir/sitemap.xml`
4. Inspect `/` and `/rules`

Optional: replace `apps/web/public/og-cover.jpg` with a 1200×630 brand image and rebuild.

## 5) Updates

```bash
cd /opt/ashen-crown
# sync new files
docker compose --env-file .env.production up -d --build
```

## Notes

- Rooms are **in-memory**; container restart clears active rooms.
- CORS: `WEB_ORIGIN=https://ashgames.ir,https://www.ashgames.ir`
- Production client uses same-origin (`window.location.origin`) for API/WS.

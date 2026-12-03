# Infra — Docker stack for ashgames.ir

Runs **nginx + app** in Docker. No host nginx install required.

```text
User --HTTPS--> CDN --HTTP:80--> ashen-crown-nginx --proxy--> ashen-crown-app:4000
```

## Layout

```text
infra/
├── Dockerfile              # app image (build context = repo root)
├── docker-compose.yml      # app + nginx
├── nginx/default.conf      # reverse proxy + WebSocket
└── README.md
```

## Run

From repo root:

```bash
cp .env.production.example .env.production
# set SESSION_SECRET

# stop any old single-container stack first
docker rm -f ashen-crown 2>/dev/null || true

docker compose --env-file .env.production up -d --build
```

Check:

```bash
curl http://127.0.0.1/health
docker compose ps
```

Point the CDN origin at this server on **port 80**.

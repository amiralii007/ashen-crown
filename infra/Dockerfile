# THE ASHEN CROWN — production image for ashgames.ir
# Builds the monorepo and runs Express (API + Socket.IO) serving the SPA.
# Build context is the repo root (see infra/docker-compose.yml).

FROM node:22-alpine AS build
WORKDIR /repo

COPY package.json package-lock.json tsconfig.base.json ./
COPY apps ./apps
COPY packages ./packages
COPY prisma ./prisma

# Fail fast if upload is incomplete
RUN test -f packages/shared/src/index.ts \
  && test -f packages/game-engine/src/index.ts \
  && test -f apps/server/src/index.ts \
  && test -f apps/web/package.json \
  || (echo "ERROR: incomplete project upload" && exit 1)

# Never reuse a host-copied node_modules (breaks workspace links in Linux image)
RUN rm -rf node_modules apps/*/node_modules packages/*/node_modules

# Do not use --omit=optional: that also drops Rollup's Alpine binary
# (@rollup/rollup-linux-x64-musl) and breaks vite build.
RUN npm ci \
  && test -e node_modules/@ashen-crown/shared/package.json \
  && test -e node_modules/@ashen-crown/game-engine/package.json \
  || (echo "ERROR: npm workspaces did not link @ashen-crown/* — check package-lock.json" && exit 1)

ENV VITE_SERVER_URL=same
RUN npm run build \
  && test -f packages/shared/dist/index.js \
  && test -f packages/game-engine/dist/index.js \
  && test -f apps/server/dist/index.js \
  && test -f apps/web/dist/index.html \
  || (echo "ERROR: build did not emit expected dist files" && exit 1)

FROM node:22-alpine AS runtime
WORKDIR /repo
ENV NODE_ENV=production
ENV PORT=4000
ENV WEB_DIST=/repo/apps/web/dist

COPY --from=build /repo/package.json ./package.json
COPY --from=build /repo/apps/server/package.json ./apps/server/package.json
COPY --from=build /repo/packages/shared/package.json ./packages/shared/package.json
COPY --from=build /repo/packages/game-engine/package.json ./packages/game-engine/package.json
COPY --from=build /repo/node_modules ./node_modules
COPY --from=build /repo/apps/server/dist ./apps/server/dist
COPY --from=build /repo/packages/shared/dist ./packages/shared/dist
COPY --from=build /repo/packages/game-engine/dist ./packages/game-engine/dist
COPY --from=build /repo/apps/web/dist ./apps/web/dist

EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:4000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "apps/server/dist/index.js"]

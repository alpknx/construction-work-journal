FROM node:20-alpine AS client-builder
WORKDIR /client
COPY client/package*.json ./
RUN npm ci
COPY client ./
RUN npm run build

FROM node:20-alpine AS server-builder
WORKDIR /server
COPY server/package*.json ./
RUN npm ci
COPY server ./
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY --from=server-builder /server/dist ./dist
COPY --from=client-builder /client/dist ./public
COPY server/migrations ./migrations
EXPOSE 3000
CMD sh -c "node dist/migrate.js && node dist/index.js"

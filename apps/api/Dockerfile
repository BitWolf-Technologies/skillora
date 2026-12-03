FROM node:24-bookworm-slim AS build
WORKDIR /app
ENV MONGOMS_DISABLE_POSTINSTALL=1
COPY package*.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
RUN npm ci --include=dev
COPY apps/api apps/api
RUN npm run build -w @skillora/api
FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production PORT=4200
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
USER node
EXPOSE 4200
CMD ["node","apps/api/dist/server.js"]

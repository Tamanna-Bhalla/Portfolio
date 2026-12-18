FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runtime
ENV NODE_ENV=production \
    PORT=3001 \
    UPLOAD_DIR=/var/lib/tamanna/uploads
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/server ./server
COPY --from=build /app/dist ./dist
RUN mkdir -p /var/lib/tamanna/uploads \
    && chown -R node:node /app /var/lib/tamanna
USER node
VOLUME ["/var/lib/tamanna/uploads"]
EXPOSE 3001
CMD ["npm", "start"]

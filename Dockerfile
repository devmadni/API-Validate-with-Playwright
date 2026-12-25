# Small official Node.js image
FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=production

# Copy the package files first so Docker can cache the installed dependencies
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copy the application code
COPY src ./src
COPY public ./public

# Run as a normal user instead of root
USER node

EXPOSE 3000

HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT:-3000}/api/health" || exit 1

CMD ["node", "src/server.js"]

# Cotify SV — imagen única con API (3001) y servicio PDF (3002).
FROM node:24-alpine
WORKDIR /app

# Dependencias (npm ci instala devDependencies, incluye tsx para ejecutar TS).
COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json ./
COPY shared ./shared
COPY server ./server
COPY pdf-service ./pdf-service

# Directorio de datos: montar EFS aquí para persistencia.
RUN mkdir -p /app/data
ENV DATABASE_PATH=/app/data/cotify.sqlite \
    PDF_SERVICE_URL=http://127.0.0.1:3002 \
    PORT=3001 \
    PDF_PORT=3002 \
    PDF_HOST=127.0.0.1

EXPOSE 3001 3002

# Arranca PDF y API; `wait` mantiene el contenedor vivo.
CMD ["sh", "-c", "npx tsx pdf-service/index.ts & npx tsx server/index.ts & wait"]

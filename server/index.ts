import "dotenv/config";
import { openDatabase } from "./db.ts";
import { createApp, seedDemo } from "./app.ts";
if (!process.env.JWT_SECRET || !process.env.PDF_SERVICE_SECRET)
  throw Error(
    "Configura JWT_SECRET y PDF_SERVICE_SECRET en .env. Ejecuta npm run dev para entorno local.",
  );
const db = openDatabase(process.env.DATABASE_PATH ?? "./data/cotify.sqlite");
if (process.env.SEED_DEMO === "true") await seedDemo(db);
const app = createApp({
  db,
  jwtSecret: process.env.JWT_SECRET,
  pdfSecret: process.env.PDF_SERVICE_SECRET,
  pdfUrl: process.env.PDF_SERVICE_URL ?? "http://127.0.0.1:3002",
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:8081",
});
const server = app.listen(Number(process.env.PORT ?? 3001), "0.0.0.0", () =>
  console.log(`Cotify API: http://localhost:${process.env.PORT ?? 3001}`),
);
process.on("SIGTERM", () =>
  server.close(() => {
    db.close();
    process.exit(0);
  }),
);

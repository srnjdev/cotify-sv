import "dotenv/config";
import { createPdfApp } from "./app.ts";
if (!process.env.PDF_SERVICE_SECRET)
  throw Error("Configura PDF_SERVICE_SECRET.");
createPdfApp(process.env.PDF_SERVICE_SECRET).listen(
  Number(process.env.PDF_PORT ?? 3002),
  process.env.PDF_HOST ?? "127.0.0.1",
  () =>
    console.log(`Cotify PDF: http://localhost:${process.env.PDF_PORT ?? 3002}`),
);

import express from "express";
import PDFDocument from "pdfkit";
import { fileURLToPath } from "node:url";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { quoteSchema } from "../shared/validation.ts";
import { totals, money, lineTotal } from "../shared/domain.ts";
export function createPdfApp(secret: string) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "1mb" }));
  app.get("/health", (_req, res) =>
    res.json({ status: "ok", service: "cotify-pdf" }),
  );
  app.post("/render", (req, res) => {
    const a = Buffer.from(req.headers.authorization ?? ""),
      b = Buffer.from(`Bearer ${secret}`);
    if (a.length !== b.length || !timingSafeEqual(a, b))
      return res.sendStatus(401);
    const parsed = z
      .object({ quote: quoteSchema, technician: z.string().min(1).max(200) })
      .safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ error: "Datos de cotización inválidos." });
    const { quote: q, technician } = parsed.data;
    const doc = new PDFDocument({
      size: "A4",
      margin: 48,
      info: { Title: `Cotización ${q.code}`, Author: technician },
    });
    doc.registerFont(
      "Inter",
      fileURLToPath(new URL("./assets/Inter_400Regular.ttf", import.meta.url)),
    );
    doc.registerFont(
      "Inter-Bold",
      fileURLToPath(new URL("./assets/Inter_700Bold.ttf", import.meta.url)),
    );
    res.type("application/pdf");
    doc.pipe(res);
    doc.rect(0, 0, 595, 112).fill("#10233f");
    doc
      .font("Inter-Bold")
      .fontSize(25)
      .fillColor("white")
      .text("COTIFY SV", 48, 42);
    doc
      .fontSize(10)
      .font("Inter")
      .text("COTIZACIONES CLARAS, ESTÉS DONDE ESTÉS.", 48, 80);
    doc.fillColor("#63728a").fontSize(11).text(`COTIZACIÓN ${q.code}`, 48, 143);
    doc.fillColor("#10233f").fontSize(12).text(`Cliente: ${q.client}`, 48, 174);
    if (q.phone) doc.text(`Teléfono: ${q.phone}`);
    doc.moveDown().font("Inter-Bold").fontSize(19).text(q.title);
    doc.font("Inter").fontSize(11).fillColor("#63728a");
    if (q.description) doc.moveDown().text(q.description);
    doc
      .moveDown()
      .text(
        `Preparada por ${technician} · ${new Date(q.updatedAt).toLocaleDateString("es-SV")}`,
      );
    doc.moveDown(2);
    function tableHeader() {
      const y = doc.y;
      doc.rect(48, y, 499, 27).fill("#e9f0ff");
      doc
        .font("Inter-Bold")
        .fillColor("#10233f")
        .fontSize(10)
        .text("DESCRIPCIÓN", 60, y + 9, { width: 270 });
      doc.text("CANT.", 342, y + 9, { width: 55 });
      doc.text("IMPORTE", 430, y + 9, { width: 100, align: "right" });
      doc.y = y + 38;
    }
    tableHeader();
    for (const i of q.items) {
      const label = i.name;
      const h = Math.max(34, doc.heightOfString(label, { width: 270 }) + 17);
      if (doc.y + h > 720) {
        doc.addPage();
        tableHeader();
      }
      const y = doc.y;
      doc
        .font("Inter")
        .fontSize(11)
        .fillColor("#63728a")
        .text(label, 60, y, { width: 270 });
      doc.text(`${i.quantity} ${i.unit}`, 342, y, { width: 76 });
      doc.text(money(lineTotal(i.saleCents, i.quantity)), 430, y, {
        width: 100,
        align: "right",
      });
      doc
        .moveTo(48, y + h - 9)
        .lineTo(547, y + h - 9)
        .strokeColor("#e3e9f1")
        .stroke();
      doc.y = y + h;
    }
    if (doc.y > 660) doc.addPage();
    const y = doc.y + 20;
    doc
      .font("Inter-Bold")
      .fontSize(16)
      .fillColor("#10233f")
      .text("TOTAL USD", 60, y)
      .text(money(totals(q.items).final), 400, y, {
        width: 130,
        align: "right",
      });
    doc
      .font("Inter")
      .fontSize(10)
      .fillColor("#63728a")
      .text("Gracias por confiar en nuestros servicios.", 60, y + 53);
    doc.end();
  });
  return app;
}

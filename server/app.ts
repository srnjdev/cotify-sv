import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { z } from "zod";
import {
  credentials,
  registration,
  quoteSchema,
} from "../shared/validation.ts";
import { demoQuotes, totals, type Quote } from "../shared/domain.ts";
interface Config {
  db: DatabaseSync;
  jwtSecret: string;
  pdfSecret: string;
  pdfUrl: string;
  corsOrigin: string;
  seedDemo?: boolean;
}
interface UserRow {
  id: string;
  name: string;
  email: string;
  password: string;
  token_version: number;
}
export function createApp(c: Config) {
  const app = express();
  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({ origin: c.corsOrigin.split(","), credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  app.get("/health", (_req, res) =>
    res.json({ status: "ok", service: "cotify-api" }),
  );
  app.use(
    "/auth",
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 60,
      standardHeaders: "draft-8",
      legacyHeaders: false,
    }),
  );
  const publicUser = (u: UserRow) => ({
    id: u.id,
    name: u.name,
    email: u.email,
  });
  function session(u: UserRow) {
    return {
      user: publicUser(u),
      token: jwt.sign({ ver: u.token_version }, c.jwtSecret, {
        subject: u.id,
        expiresIn: "7d",
        issuer: "cotify-sv",
        audience: "cotify-mobile",
      }),
    };
  }
  app.post("/auth/register", async (req, res) => {
    const b = registration.parse(req.body);
    if (c.db.prepare("SELECT id FROM users WHERE email=?").get(b.email))
      return res.status(409).json({ error: "El correo ya está registrado." });
    const u = {
      id: randomUUID(),
      ...b,
      password: await bcrypt.hash(b.password, 12),
      token_version: 0,
    };
    c.db
      .prepare("INSERT INTO users(id,name,email,password) VALUES(?,?,?,?)")
      .run(u.id, u.name, u.email, u.password);
    res.status(201).json(session(u));
  });
  app.post("/auth/login", async (req, res) => {
    const b = credentials.parse(req.body);
    const u = c.db
      .prepare("SELECT * FROM users WHERE email=?")
      .get(b.email) as unknown as UserRow | undefined;
    if (!u || !(await bcrypt.compare(b.password, u.password)))
      return res
        .status(401)
        .json({ error: "Correo o contraseña incorrectos." });
    res.json(session(u));
  });
  app.use((req, res, next) => {
    try {
      const token = req.headers.authorization?.replace(/^Bearer /, "");
      if (!token) throw Error();
      const p = jwt.verify(token, c.jwtSecret, {
        issuer: "cotify-sv",
        audience: "cotify-mobile",
      }) as jwt.JwtPayload;
      const u = c.db
        .prepare("SELECT * FROM users WHERE id=?")
        .get(p.sub as string) as unknown as UserRow | undefined;
      if (!u || u.token_version !== p.ver) throw Error();
      res.locals.user = u;
      next();
    } catch {
      res
        .status(401)
        .json({ error: "Tu sesión expiró. Inicia sesión de nuevo." });
    }
  });
  app.get("/auth/me", (_req, res) => res.json(publicUser(res.locals.user)));
  app.post("/auth/password", async (req, res) => {
    const b = z
      .object({
        currentPassword: z.string(),
        password: credentials.shape.password,
      })
      .parse(req.body);
    const u = res.locals.user as UserRow;
    if (!(await bcrypt.compare(b.currentPassword, u.password)))
      return res
        .status(400)
        .json({ error: "La contraseña actual es incorrecta." });
    c.db
      .prepare(
        "UPDATE users SET password=?,token_version=token_version+1 WHERE id=?",
      )
      .run(await bcrypt.hash(b.password, 12), u.id);
    res.json({ ok: true });
  });
  app.post("/auth/logout", (_req, res) => {
    c.db
      .prepare("UPDATE users SET token_version=token_version+1 WHERE id=?")
      .run(res.locals.user.id);
    res.json({ ok: true });
  });
  const list = (id: string) =>
    (
      c.db
        .prepare("SELECT body FROM quotes WHERE owner=? ORDER BY rowid DESC")
        .all(id) as { body: string }[]
    ).map((r) => JSON.parse(r.body) as Quote);
  app.get("/quotes", (_req, res) =>
    res.json({
      quotes: list(res.locals.user.id).filter((q) => !q.deleted),
    }),
  );
  app.post("/sync", (req, res) => {
    const changes = z.array(quoteSchema).max(100).parse(req.body.changes);
    const owner = res.locals.user.id;
    const accepted: Quote[] = [],
      conflicts: Quote[] = [];
    c.db.exec("BEGIN IMMEDIATE");
    try {
      for (const q of changes) {
        const old = c.db
          .prepare("SELECT body,revision FROM quotes WHERE owner=? AND id=?")
          .get(owner, q.id) as { body: string; revision: number } | undefined;
        // A repeated upload after a lost response is idempotent.
        if (old) {
          const prev = JSON.parse(old.body) as Quote;
          const comparable = (x: Quote) =>
            JSON.stringify({
              client: x.client,
              title: x.title,
              phone: x.phone,
              description: x.description,
              status: x.status,
              items: x.items,
              deleted: !!x.deleted,
            });
          if (comparable(prev) === comparable(q)) {
            accepted.push(prev);
            continue;
          }
          if (old.revision !== q.revision) {
            conflicts.push(prev);
            continue;
          }
        } else if (q.revision !== 0) {
          conflicts.push({ ...q, revision: 0 });
          continue;
        }
        const saved: Quote = {
          ...q,
          code: old
            ? (JSON.parse(old.body) as Quote).code
            : `COT-${new Date().getFullYear()}-${randomUUID().slice(0, 8).toUpperCase()}`,
          updatedAt: new Date().toISOString(),
          revision: (old?.revision ?? 0) + 1,
          synced: true,
        };
        c.db
          .prepare(
            "INSERT INTO quotes(owner,id,body,revision) VALUES(?,?,?,?) ON CONFLICT(owner,id) DO UPDATE SET body=excluded.body,revision=excluded.revision",
          )
          .run(owner, q.id, JSON.stringify(saved), saved.revision);
        accepted.push(saved);
      }
      c.db.exec("COMMIT");
    } catch (e) {
      c.db.exec("ROLLBACK");
      throw e;
    }
    res.json({ accepted, conflicts, quotes: list(owner) });
  });
  app.get("/dashboard", (_req, res) => {
    const now = new Date();
    const previous = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const quotes = list(res.locals.user.id).filter(
      (q) => q.status === "Emitida" && !q.deleted,
    );
    const sum = (rows: Quote[]) =>
      rows.reduce(
        (a, q) => {
          const t = totals(q.items);
          return {
            cost: a.cost + t.cost,
            profit: a.profit + t.profit,
            final: a.final + t.final,
          };
        },
        { cost: 0, profit: 0, final: 0 },
      );
    const month = (d: Date, q: Quote) =>
      q.updatedAt.slice(0, 7) === d.toISOString().slice(0, 7);
    const current = sum(quotes.filter((q) => month(now, q))),
      past = sum(quotes.filter((q) => month(previous, q)));
    res.json({
      ...current,
      growth: past.final
        ? ((current.final - past.final) / past.final) * 100
        : null,
    });
  });
  app.get("/quotes/:id/pdf", async (req, res) => {
    const row = c.db
      .prepare("SELECT body FROM quotes WHERE owner=? AND id=?")
      .get(res.locals.user.id, String(req.params.id)) as
      { body: string } | undefined;
    if (!row)
      return res.status(404).json({ error: "Cotización no encontrada." });
    const q = JSON.parse(row.body) as Quote;
    if (q.deleted)
      return res.status(404).json({ error: "Cotización no encontrada." });
    if (q.status !== "Emitida")
      return res
        .status(409)
        .json({ error: "Emite la cotización antes de generar el PDF." });
    try {
      const pdf = await fetch(`${c.pdfUrl}/render`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${c.pdfSecret}`,
        },
        body: JSON.stringify({ quote: q, technician: res.locals.user.name }),
        signal: AbortSignal.timeout(15000),
      });
      if (!pdf.ok) throw Error();
      res
        .type("application/pdf")
        .attachment(`${q.code}.pdf`)
        .send(Buffer.from(await pdf.arrayBuffer()));
    } catch {
      res.status(503).json({
        error: "El servicio PDF no está disponible. Intenta de nuevo.",
      });
    }
  });
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof z.ZodError)
      return res.status(400).json({
        error: "Revisa los datos ingresados.",
        details: err.issues.map((i) => i.message),
      });
    if (err instanceof SyntaxError)
      return res.status(400).json({ error: "JSON inválido." });
    console.error(err);
    res.status(500).json({ error: "No fue posible completar la solicitud." });
  });
  return app;
}
export async function seedDemo(db: DatabaseSync) {
  const email = "tecnico@ejemplo.com";
  if (db.prepare("SELECT id FROM users WHERE email=?").get(email)) return;
  const id = randomUUID();
  db.prepare("INSERT INTO users(id,name,email,password) VALUES(?,?,?,?)").run(
    id,
    "Sergio Ramírez",
    email,
    await bcrypt.hash("Cotify2026!", 12),
  );
  for (const q of demoQuotes())
    db.prepare(
      "INSERT INTO quotes(owner,id,body,revision) VALUES(?,?,?,?)",
    ).run(id, q.id, JSON.stringify(q), q.revision);
}

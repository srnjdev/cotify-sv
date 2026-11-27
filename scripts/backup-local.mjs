import { DatabaseSync, backup } from "node:sqlite";
import { config } from "dotenv";
import {
  existsSync,
  mkdirSync,
  copyFileSync,
  chmodSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { resolve, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";

const root = fileURLToPath(new URL("../", import.meta.url));
config({ path: resolve(root, ".env"), quiet: true });
const version = JSON.parse(
  readFileSync(resolve(root, "package.json"), "utf8"),
).version;
const stamp = new Date().toISOString();
const destination = resolve(
  root,
  "backups",
  `local-${stamp.replace(/[:.]/g, "-")}`,
);
mkdirSync(destination, { recursive: true, mode: 0o700 });
const files = [];
function record(path) {
  chmodSync(path, 0o600);
  files.push({
    path: relative(destination, path),
    sha256: createHash("sha256").update(readFileSync(path)).digest("hex"),
  });
}
function copy(source, target) {
  if (!existsSync(source)) return;
  const out = resolve(destination, target);
  mkdirSync(dirname(out), { recursive: true, mode: 0o700 });
  copyFileSync(source, out);
  record(out);
}
const databasePath = process.env.DATABASE_PATH ?? "./data/cotify.sqlite";
if (databasePath !== ":memory:" && existsSync(resolve(root, databasePath))) {
  const out = resolve(destination, "data/cotify.sqlite");
  mkdirSync(dirname(out), { recursive: true, mode: 0o700 });
  const source = new DatabaseSync(resolve(root, databasePath), {
    readOnly: true,
  });
  try {
    await backup(source, out);
  } finally {
    source.close();
  }
  record(out);
}
for (const [directory, label] of [
  [root, "server"],
  [resolve(root, "mobile"), "mobile"],
]) {
  for (const name of readdirSync(directory)) {
    if (name.startsWith(".env") && !name.endsWith(".example"))
      copy(resolve(directory, name), `config/${label}/${name}`);
  }
}
copy(
  resolve(root, "mobile/android/app/build/outputs/apk/release/app-release.apk"),
  `artifacts/cotify-sv-${version}-android-local.apk`,
);
let commit = null;
try {
  commit = execFileSync("git", ["rev-parse", "HEAD"], {
    cwd: root,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
} catch {
  /* First backup can precede the first commit. */
}
writeFileSync(
  resolve(destination, "manifest.json"),
  JSON.stringify(
    {
      version,
      createdAt: stamp,
      localTime: new Intl.DateTimeFormat("es-SV", {
        timeZone: "America/El_Salvador",
        dateStyle: "full",
        timeStyle: "long",
      }).format(new Date(stamp)),
      commit,
      scope:
        "Server database, environment files and existing local APK; device cache and downloaded PDFs are not included.",
      files,
    },
    null,
    2,
  ) + "\n",
  { mode: 0o600 },
);
console.log(`Respaldo creado: ${relative(root, destination)}`);
console.log(
  `Archivos respaldados: ${files.length}. No se modificó la base activa ni se exportó el almacenamiento del teléfono.`,
);

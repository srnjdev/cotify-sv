import { spawn } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
if (!existsSync(".env"))
  writeFileSync(
    ".env",
    `PORT=3001\nPDF_PORT=3002\nPDF_SERVICE_URL=http://127.0.0.1:3002\nJWT_SECRET=${randomBytes(48).toString("hex")}\nPDF_SERVICE_SECRET=${randomBytes(48).toString("hex")}\nSEED_DEMO=false\nCORS_ORIGIN=http://localhost:8081,http://127.0.0.1:8081\n`,
    { mode: 0o600 },
  );
const children = ["api", "pdf"].map((task) =>
  spawn("npm", ["run", task], { stdio: "inherit" }),
);
function stop() {
  for (const p of children) p.kill("SIGTERM");
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
for (const p of children)
  p.on("exit", (code) => {
    if (code) stop();
  });

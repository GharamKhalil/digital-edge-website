import { spawnSync } from "node:child_process";
import net from "node:net";
import { fileURLToPath } from "node:url";
import { readExecutionProfile } from "./execution-profile.mjs";

const [command, ...args] = process.argv.slice(2);
if (!["dev", "build"].includes(command)) throw new Error("Expected dev or build.");
const managedLinux = readExecutionProfile() === "managed-linux";

if (managedLinux && command === "build") {
  const result = spawnSync("bash", [
    fileURLToPath(new URL("./build-verified.sh", import.meta.url)), ...args,
  ], { stdio: "inherit" });
  if (result.error) throw result.error;
  process.exit(result.status ?? 1);
}

const DEFAULT_PORT = 5173;

/** هل المنفذ متاح على العنوانين المحليين (IPv4 وIPv6)؟ */
function portIsFree(port) {
  const probe = host => new Promise(resolve => {
    const server = net.createServer();
    server.once("error", error => resolve(error.code === "EADDRNOTAVAIL" || error.code === "EAFNOSUPPORT"));
    server.listen({ port, host, exclusive: true }, () => server.close(() => resolve(true)));
  });
  return probe("127.0.0.1").then(free => free && probe("::1"));
}

/**
 * المنفذ الافتراضي 5173. إن كان مشغولًا (غالبًا نسخة قديمة من الموقع ما زالت تعمل في طرفية أخرى)
 * نختار أول منفذ متاح بعده بدل أن يتوقف الخادم، ونطبع الرابط الصحيح بوضوح. --port الصريح يبقى كما هو.
 */
async function devPortArgs() {
  if (managedLinux || command !== "dev" || args.some(arg => arg === "--port" || arg.startsWith("--port="))) return [];
  for (let port = DEFAULT_PORT; port < DEFAULT_PORT + 30; port++) {
    if (await portIsFree(port)) {
      if (port !== DEFAULT_PORT) {
        console.log(`\n⚠ المنفذ ${DEFAULT_PORT} مستخدم من برنامج آخر (غالبًا نسخة سابقة من الموقع ما زالت تعمل في طرفية أخرى).`);
        console.log(`  Port ${DEFAULT_PORT} is in use (probably an older copy of the site still running in another terminal).`);
        console.log(`  ➜ افتحي هذا الرابط / Open: http://localhost:${port}\n`);
      }
      return ["--port", String(port), "--strictPort"];
    }
  }
  throw new Error(`No free port between ${DEFAULT_PORT} and ${DEFAULT_PORT + 29}. Close old dev servers and try again.`);
}

// Import in this process so the preview owner retains its PID and signals.
const cli = new URL(managedLinux
  ? "../node_modules/vite/bin/vite.js"
  : "../node_modules/vinext/dist/cli.js", import.meta.url);
process.argv = [process.execPath, fileURLToPath(cli), command, ...(await devPortArgs()), ...args];
await import(cli.href);

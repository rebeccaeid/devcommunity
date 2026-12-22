// Starts Next.js or Vitest from the project's real path.
//
// VS Code on Windows can open a terminal in "c:\..." while Node resolves modules
// under "C:\...". Tools then see two copies of every file: `next dev` never finishes
// compiling and Vitest can't find its runner. On other systems this changes nothing.
import { spawn } from "node:child_process";
import { realpathSync } from "node:fs";
import { join } from "node:path";

const tools = { next: "next/dist/bin/next", vitest: "vitest/vitest.mjs" };
const [tool, ...args] = process.argv.slice(2);
const root = realpathSync.native(process.cwd());

const child = spawn(process.execPath, [join(root, "node_modules", tools[tool]), ...args], { cwd: root, stdio: "inherit" });
// Ctrl+C reaches the child too; wait for it to shut down before exiting.
process.on("SIGINT", () => {});
process.on("SIGTERM", () => child.kill());
child.on("exit", (code) => process.exit(code ?? 1));

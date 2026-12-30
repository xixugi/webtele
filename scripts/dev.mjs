import { spawn } from "node:child_process"
import { fileURLToPath } from "node:url"
import { dirname, resolve } from "node:path"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const children = [
  spawn(process.execPath, ["scripts/api-server.mjs"], {
    cwd: root,
    stdio: "inherit",
  }),
  spawn(process.execPath, ["node_modules/vite/bin/vite.js"], {
    cwd: root,
    stdio: "inherit",
  }),
]

let stopping = false
function stop(code = 0) {
  if (stopping) return
  stopping = true
  for (const child of children) {
    if (!child.killed) child.kill()
  }
  process.exitCode = code
}

process.on("SIGINT", () => stop())
process.on("SIGTERM", () => stop())
for (const child of children) {
  child.on("exit", (code) => {
    if (!stopping) stop(code ?? 1)
  })
}

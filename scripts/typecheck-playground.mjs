import { spawnSync } from "node:child_process"

const project = process.env.FISHTVUE_SOURCE === "npm" ? "tsconfig.npm.json" : "tsconfig.json"
const result = spawnSync("vue-tsc", ["-p", project, "--noEmit", "--pretty", "false"], {
  stdio: "inherit",
  shell: process.platform === "win32"
})

if (result.error) throw result.error
process.exitCode = result.status ?? 1

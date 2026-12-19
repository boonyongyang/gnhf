#!/usr/bin/env node
// Stand-in for the `pi` CLI in --mode json. MOCK_PI_MODE picks behaviour;
// MOCK_PI_STATE counts invocations so "limit-then-ok" rejects once then works.
import { readFileSync, writeFileSync, appendFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const mode = process.env.MOCK_PI_MODE ?? "limit-then-ok";
const state = process.env.MOCK_PI_STATE;
let n = 0;
if (state && existsSync(state)) n = Number(readFileSync(state, "utf-8"));
n += 1;
if (state) writeFileSync(state, String(n));
appendFileSync(process.env.MOCK_PI_LOG, JSON.stringify({ t: new Date().toISOString(), call: n, mode, argv: process.argv.slice(2) }) + "\n");
process.stdin.resume(); process.stdin.on("data", () => {});
const emit = (o) => process.stdout.write(JSON.stringify(o) + "\n");
const errorMsg = (m) => emit({ type: "message_end", message: { role: "assistant", stopReason: "error", errorMessage: m, content: [] } });
process.stdin.on("end", () => {
  if (mode === "always-limit" || (mode === "limit-then-ok" && n === 1)) {
    errorMsg(process.env.MOCK_PI_ERR ?? "Codex error: The usage limit has been reached");
    process.exit(0);
  }
  if (mode === "transient") {
    errorMsg("Codex error: rate limit exceeded, retry in 2s");
    process.exit(0);
  }
  writeFileSync(join(process.cwd(), `work-${n}.txt`), `iteration work ${n}\n`);
  emit({ type: "message_end", message: { role: "assistant", stopReason: "stop",
    content: [{ type: "text", text: JSON.stringify({ success: true, summary: `did work ${n}`, key_changes_made: [`work-${n}.txt`], key_learnings: [] }) }],
    usage: { input: 10, output: 5 } } });
  process.exit(0);
});

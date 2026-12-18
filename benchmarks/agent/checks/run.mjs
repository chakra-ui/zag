// pnpm --filter zag-agent-benchmark check [name...]
// Scripted Playwright checks of the screens and their agent tools. No agent runs and no Claude usage.
// Starts the dev server when one isn't up. Each check file exports a default function given { open, check, framework }.
// A "vue:" name runs the group against the Vue screens instead of the React ones.
import { spawn } from "node:child_process"
import path from "node:path"
import { chromium } from "@playwright/test"

const all = [
  "task",
  "unmount",
  "browser",
  "rejects",
  "custom-ids",
  "safety",
  "permissions",
  "reading",
  "dialogs",
  "strict",
  "components",
  "observe",
  "changes",
  "review",
  "webmcp",
  "vue:task",
  "vue:unmount",
  "vue:rejects",
  "vue:changes",
  "svelte:task",
  "svelte:unmount",
  "svelte:rejects",
  "svelte:changes",
  "solid:task",
  "solid:unmount",
  "solid:rejects",
  "solid:changes",
]
const names = process.argv.slice(2).length ? process.argv.slice(2) : all

const port = Number(process.env.BENCHMARK_PORT ?? 5410)
const app = `http://localhost:${port}`
const isUp = () =>
  fetch(app).then(
    (response) => response.text().then((html) => html.includes('name="agent-benchmark"')),
    () => false,
  )

let server
if (!(await isUp())) {
  server = spawn("pnpm", ["dev"], {
    cwd: path.join(import.meta.dirname, ".."),
    env: { ...process.env, BENCHMARK_PORT: String(port) },
    stdio: "ignore",
    detached: true,
  })
  for (let tries = 0; tries < 120 && !(await isUp()); tries++) {
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
}

const browser = await chromium.launch()
// The browser's own WebMCP, for the checks that call it; the others put a stand-in in its place
let webmcpBrowser
const failures = []

// Opens a screen with its agent tools on the page, and gives shortcuts to them.
async function open(query, { webmcp = false } = {}) {
  if (webmcp) webmcpBrowser ??= await chromium.launch({ args: ["--enable-features=WebMCP"] })
  const page = await (webmcp ? webmcpBrowser : browser).newPage({ viewport: { width: 480, height: 900 } })
  const errors = []
  page.on("pageerror", (error) => errors.push(String(error)))
  await page.goto(`${app}/?${new URLSearchParams(query)}`)
  await page.waitForSelector("body[data-mounted]")
  const call = (name, input) => page.evaluate(([name, input]) => window.__agent[name](input), [name, input])
  return {
    page,
    errors,
    call,
    list: () => call("list"),
    run: (...steps) => call("run", { steps }),
    saved: () => page.evaluate(() => window.__saved ?? []),
  }
}

async function check(name, fn) {
  try {
    await fn()
    console.log(`ok    ${name}`)
  } catch (error) {
    failures.push(name)
    console.log(
      `FAIL  ${name}\n      ${String(error?.message ?? error)
        .split("\n")
        .join("\n      ")}`,
    )
  }
}

try {
  for (const name of names) {
    console.log(`\n${name}`)
    const [framework, group] = name.includes(":") ? name.split(":") : ["react", name]
    const { default: run } = await import(`./${group}.mjs`)
    await run({ open, check, framework })
  }
} finally {
  await browser.close()
  await webmcpBrowser?.close()
  if (server) process.kill(-server.pid)
}

console.log(failures.length ? `\n${failures.length} failed` : "\nAll passed")
process.exit(failures.length ? 1 : 0)

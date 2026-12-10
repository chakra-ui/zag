import { appendFileSync, mkdirSync } from "node:fs"
import { createServer } from "node:http"
import path from "node:path"
import { chromium } from "@playwright/test"

// Shaped like the Playwright MCP server's core tools: an accessibility
// snapshot with refs, and actions on refs that answer with the new snapshot.
function browserTools(page) {
  const snapshot = () => page.locator("body").ariaSnapshot({ mode: "ai" })
  const settled = async () => {
    await page.waitForTimeout(150)
    return snapshot()
  }
  return {
    snapshot,
    async click(ref) {
      await page.locator(`aria-ref=${ref}`).click({ timeout: 3000 })
      return settled()
    },
    async type(ref, text) {
      await page.locator(`aria-ref=${ref}`).fill(text, { timeout: 3000 })
      return settled()
    },
    async press(key) {
      await page.keyboard.press(key)
      return settled()
    },
  }
}

// The tools the page registered with WebMCP, called the way the browser's agent calls them
function webmcpTools(page, tools) {
  const call = (name) => (input) =>
    page.evaluate(
      async ([name, input]) => {
        const tool = (await document.modelContext.getTools()).find((each) => each.name === name)
        return document.modelContext.executeTool(tool, input)
      },
      [name, input ? JSON.parse(input) : {}],
    )
  return Object.fromEntries(tools.map((tool) => [tool.name, call(tool.name)]))
}

// Waits until the page's tools are registered, then lists them as the browser does
async function registerWebmcp(page) {
  await page.evaluate(() => {
    window.__registerTools(window.__agent, { allow: () => true })
  })
  await page.waitForFunction(async () => (await document.modelContext.getTools()).length === 4)
  return page.evaluate(async () =>
    (await document.modelContext.getTools()).map((tool) => ({
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema,
    })),
  )
}

// A log of tool calls in the page's corner, for a recorded run
async function showCall(page, tool, args) {
  await page.evaluate(
    ([tool, args]) => {
      let log = document.getElementById("tool-log")
      if (!log) {
        log = document.createElement("ol")
        log.id = "tool-log"
        log.setAttribute("data-agent-hidden", "")
        log.style.cssText =
          "position:fixed;right:8px;bottom:8px;width:300px;max-height:45vh;overflow:auto;margin:0;padding:8px 8px 8px 28px;" +
          "background:#111;color:#e5e5e5;font:12px/1.4 ui-monospace,monospace;border-radius:8px;z-index:99999;opacity:.92"
        document.body.append(log)
      }
      const line = document.createElement("li")
      line.textContent = `${tool} ${args.join(" ")}`.slice(0, 400)
      log.append(line)
      log.scrollTop = log.scrollHeight
    },
    [tool, args],
  )
}

function agentTools(page, tools) {
  const call = (name) => (input) =>
    page.evaluate(([name, input]) => window.__callTool(name, input), [name, input ? JSON.parse(input) : {}])
  return Object.fromEntries(tools.map((tool) => [tool.name, call(tool.name)]))
}

/**
 * Opens one screen in its own browser and serves its tools on this machine
 * only, to requests that carry `token`, so an agent's tool call is one short
 * command. `tools` is "browser" or "agent".
 */
async function openScreen({
  app,
  screen,
  tools,
  port,
  token,
  dir,
  label,
  panels,
  headed = false,
  video,
  x = 0,
  width = 480,
}) {
  mkdirSync(dir, { recursive: true })
  const browser = await chromium.launch({
    headless: !headed,
    executablePath: process.env.CHROMIUM,
    args: [
      ...(headed ? [`--window-position=${x},0`, `--window-size=${width},960`] : []),
      ...(tools === "webmcp" ? ["--enable-features=WebMCP"] : []),
    ],
  })
  const viewport = { width, height: 900 }
  const context = await browser.newContext({
    viewport,
    ...(video ? { recordVideo: { dir: path.join(video, `${screen}-${tools}`), size: viewport } } : {}),
  })
  const page = await context.newPage()
  const query = new URLSearchParams({
    screen,
    ...(label ? { label } : {}),
    ...(panels ? { panels } : {}),
  })
  await page.goto(`${app}/?${query}${tools === "browser" ? "" : "&agent"}`)
  await page.waitForSelector("body[data-mounted]")

  let described = null
  let available
  if (tools === "webmcp") {
    described = await registerWebmcp(page)
    available = webmcpTools(page, described)
  } else if (tools === "agent") {
    described = await page.evaluate(() => window.__agentTools)
    available = agentTools(page, described)
  } else {
    available = browserTools(page)
  }
  const started = Date.now()
  const stats = { calls: 0, chars: 0, done: false, saved: [] }

  async function answer(request) {
    let body = ""
    for await (const chunk of request) {
      body += chunk
    }
    const { tool, args = [] } = JSON.parse(body || "{}")
    const at = Date.now()
    stats.calls++
    if (video) await showCall(page, tool, args)
    if (tool === "done") {
      stats.saved = await page.evaluate(() => window.__saved ?? [])
      stats.done = true
      return "Done."
    }
    let result
    try {
      if (!Object.hasOwn(available, tool)) {
        const names = [...Object.keys(available), "done"].join(", ")
        throw new Error(`Unknown tool ${tool}. Tools: ${names}`)
      }
      result = await available[tool](...args)
    } catch (error) {
      result = { error: String(error?.message ?? error).split("\n")[0] }
    }
    const text = typeof result === "string" ? result : JSON.stringify(result)
    stats.chars += text.length
    // The result's text too, so a run can be read back to see what the model was shown before each next call.
    appendFileSync(
      path.join(dir, "calls.jsonl"),
      `${JSON.stringify({ at: at - started, ms: Date.now() - at, tool, args, chars: text.length, output: text })}\n`,
    )
    return text
  }

  const server = createServer(async (request, response) => {
    if (request.headers.authorization !== `Bearer ${token}`) {
      response.writeHead(401).end("Unauthorized.")
      return
    }
    try {
      response.end(await answer(request))
    } catch {
      response.writeHead(400).end("Bad request.")
    }
  })
  await new Promise((resolve) => server.listen(port, "127.0.0.1", resolve))

  return {
    stats,
    tools: described,
    async close() {
      server.close()
      await context.close()
      await browser.close()
    },
  }
}

export { openScreen }

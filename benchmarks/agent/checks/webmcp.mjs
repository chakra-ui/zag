// registerTools against the browser's own WebMCP, on the react-zag-components screen, calling the tools the way the
// browser's agent does: through document.modelContext.getTools() and executeTool().
import assert from "node:assert/strict"

export default async function ({ open, check }) {
  const { page, errors } = await open({ screen: "react-zag-components", agent: "" }, { webmcp: true })

  // Calls a registered tool through the browser and parses what it returns
  const execute = (name, input = {}) =>
    page.evaluate(
      async ([name, input]) => {
        const tool = (await document.modelContext.getTools()).find((each) => each.name === name)
        return JSON.parse(await document.modelContext.executeTool(tool, input))
      },
      [name, input],
    )

  // Registers with the given `allow` (as source), then waits until the browser lists all four tools
  const register = async (allow = "() => true") => {
    await page.evaluate((allow) => {
      window.__unregister = window.__registerTools(window.__agent, { allow: eval(allow), debugging: true })
    }, allow)
    await page.waitForFunction(async () => (await document.modelContext.getTools()).length === 4)
  }

  const unregister = async () => {
    await page.evaluate(() => window.__unregister())
    await page.waitForFunction(async () => (await document.modelContext.getTools()).length === 0)
  }

  await check("the browser lists the four tools with their titles and annotations", async () => {
    await register()
    const tools = await page.evaluate(async () =>
      (await document.modelContext.getTools()).map((tool) => [tool.name, tool.title, tool.annotations]),
    )
    const byName = Object.fromEntries(tools.map(([name, title, annotations]) => [name, { title, annotations }]))
    assert.deepEqual(Object.keys(byName).sort(), ["act", "changes", "query", "snapshot"])
    assert.equal(byName.act.title, "Do a task on the page")
    assert.deepEqual(byName.act.annotations, {
      consequentialHint: true,
      debugging: true,
      readOnlyHint: false,
      untrustedContentHint: true,
    })
    assert.equal(byName.snapshot.annotations.readOnlyHint, true)
    assert.equal(byName.changes.annotations.readOnlyHint, true)
    assert.equal(byName.query.annotations.readOnlyHint, false)
  })

  await check("act, query and snapshot run through executeTool", async () => {
    const acted = await execute("act", { steps: [{ ref: "Plan", action: "setValue", args: ["Pro"] }] })
    assert.equal(acted.ok, true, JSON.stringify(acted.error))
    assert.equal(acted.changed.Plan, "pro")

    const [found] = await execute("query", { text: "Plan" })
    assert.equal(found.value, "pro")

    const listed = await execute("snapshot")
    assert.equal(listed.find((entry) => entry.label === "Plan").value, "pro")
  })

  await check("changes lists what the person did since the last call", async () => {
    await execute("changes")
    await page.getByText("Team", { exact: true }).click()
    await page.waitForFunction(() => window.__agent.snapshot().find((entry) => entry.label === "Plan").value === "team")

    const { changes } = await execute("changes")
    assert.deepEqual(
      changes.map((change) => [change.label, change.previous, change.value]),
      [["Plan", "pro", "team"]],
    )
    assert.deepEqual(await execute("changes"), { changes: [] })
  })

  await check("a step that fails comes back as a result, not a thrown call", async () => {
    const result = await execute("act", { steps: [{ ref: "Nothing like it", action: "press" }] })
    assert.equal(result.ok, false)
    assert.match(result.error.message, /^Nothing named "Nothing like it"\./)
  })

  await check("a second registration is refused without taking the first one's tools", async () => {
    const warned = []
    const onConsole = (message) => message.type() === "warning" && warned.push(message.text())
    page.on("console", onConsole)
    // The last tool registered warns last
    const lastWarning = page.waitForEvent("console", (message) => message.text().includes("register changes"))
    await page.evaluate(() => (window.__second = window.__registerTools(window.__agent, { allow: () => true })))
    await lastWarning
    page.off("console", onConsole)
    await page.evaluate(() => window.__second())

    assert.equal(warned.length, 4)
    assert.match(warned[0], /registerTools couldn't register act\. InvalidStateError/)
    assert.equal(await page.evaluate(async () => (await document.modelContext.getTools()).length), 4)
  })

  await check("cancelling a call aborts allow's signal, and the step doesn't run", async () => {
    await unregister()
    // An allow that never answers, so the call is still waiting when the browser cancels it
    await register("(step, { signal }) => { window.__allowSignal = signal; return new Promise(() => {}) }")
    const outcome = await page.evaluate(async () => {
      const events = []
      for (const type of ["toolactivated", "toolcancel"]) {
        document.modelContext.addEventListener(type, (event) => events.push([type, event.toolName]))
      }
      const cancelled = new Promise((resolve) =>
        document.modelContext.addEventListener("toolcancel", resolve, { once: true }),
      )
      const act = (await document.modelContext.getTools()).find((tool) => tool.name === "act")
      const controller = new AbortController()
      const call = document.modelContext.executeTool(
        act,
        { steps: [{ ref: "Plan", action: "setValue", args: ["Free"] }] },
        { signal: controller.signal },
      )
      while (!window.__allowSignal) await new Promise((resolve) => requestAnimationFrame(resolve))
      controller.abort()
      const error = await call.then(
        () => null,
        (caught) => caught.name,
      )
      // The browser rejects the call first, then fires toolcancel and aborts the signal it gave the tool
      await cancelled
      const signal = window.__allowSignal
      if (!signal.aborted) await new Promise((resolve) => signal.addEventListener("abort", resolve, { once: true }))
      return { error, allowAborted: signal.aborted, events }
    })
    assert.equal(outcome.error, "AbortError")
    assert.equal(outcome.allowAborted, true)
    assert.deepEqual(outcome.events, [
      ["toolactivated", "act"],
      ["toolcancel", "act"],
    ])
    const plan = await page.evaluate(() => window.__agent.snapshot().find((entry) => entry.label === "Plan").value)
    assert.equal(plan, "team")
  })

  await check("unregistering removes every tool", async () => {
    await unregister()
    assert.equal(await page.evaluate(async () => (await document.modelContext.getTools()).length), 0)
  })

  await check("the page threw no errors", async () => {
    assert.deepEqual(errors, [])
  })
}

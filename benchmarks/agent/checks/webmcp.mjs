// registerTools against the browser's own WebMCP, on the react-zag-components screen, calling the tools the way the
// browser's agent does: through document.modelContext.getTools() and executeTool().
import assert from "node:assert/strict"
import { changeAt } from "./result.mjs"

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
      // oxlint-disable-next-line no-eval -- `allow` is our own source; functions can't cross into the page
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
    assert.deepEqual(Object.keys(byName).sort(), [
      "ui_find_components",
      "ui_get_user_changes",
      "ui_list_components",
      "ui_run_steps",
    ])
    assert.equal(byName.ui_run_steps.title, "Run steps on the page")
    assert.deepEqual(byName.ui_run_steps.annotations, {
      consequentialHint: true,
      debugging: true,
      readOnlyHint: false,
      untrustedContentHint: true,
    })
    assert.equal(byName.ui_list_components.annotations.readOnlyHint, true)
    assert.equal(byName.ui_get_user_changes.annotations.readOnlyHint, true)
    assert.equal(byName.ui_find_components.annotations.readOnlyHint, false)
  })

  await check("ui_run_steps, ui_find_components and ui_list_components run through executeTool", async () => {
    const acted = await execute("ui_run_steps", { steps: [{ ref: "Plan", action: "setValue", value: "Pro" }] })
    assert.equal(acted.ok, true, JSON.stringify(acted.error))
    assert.equal(changeAt(acted, "Plan")?.value, "pro")

    const [found] = await execute("ui_find_components", { text: "Plan" })
    assert.equal(found.value, "pro")

    const listed = await execute("ui_list_components")
    assert.equal(listed.find((entry) => entry.label === "Plan").value, "pro")
  })

  await check("changes lists what the user did since the last call", async () => {
    await execute("ui_get_user_changes")
    // The log hears a user's change once their input settles, after the page shows it, so wait to hear it too
    await page.evaluate(() => {
      window.__heard = []
      window.__stopHearing = window.__agent.subscribe((change) => window.__heard.push(change))
    })
    await page.getByText("Team", { exact: true }).click()
    await page.waitForFunction(() =>
      window.__heard.some((change) => change.label === "Plan" && change.value === "team"),
    )
    await page.evaluate(() => window.__stopHearing())

    const { changes } = await execute("ui_get_user_changes")
    assert.deepEqual(
      changes.map((change) => [change.label, change.previous, change.value]),
      [["Plan", "pro", "team"]],
    )
    assert.deepEqual(await execute("ui_get_user_changes"), { changes: [] })
  })

  await check("a step that fails comes back as a result, not a thrown call", async () => {
    const result = await execute("ui_run_steps", { steps: [{ ref: "Nothing like it", action: "press" }] })
    assert.equal(result.ok, false)
    assert.match(result.error.message, /^Nothing fits "Nothing like it"\./)
  })

  await check("a second registration is refused without taking the first one's tools", async () => {
    const warned = []
    const onConsole = (message) => message.type() === "warning" && warned.push(message.text())
    page.on("console", onConsole)
    // The last tool registered warns last
    const lastWarning = page.waitForEvent("console", (message) =>
      message.text().includes("the tool ui_get_user_changes"),
    )
    await page.evaluate(() => (window.__second = window.__registerTools(window.__agent, { allow: () => true })))
    await lastWarning
    page.off("console", onConsole)
    await page.evaluate(() => window.__second())

    assert.equal(warned.length, 4)
    assert.match(warned[0], /WebMCP refused the tool ui_run_steps\. InvalidStateError/)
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
      const act = (await document.modelContext.getTools()).find((tool) => tool.name === "ui_run_steps")
      const controller = new AbortController()
      const call = document.modelContext.executeTool(
        act,
        { steps: [{ ref: "Plan", action: "setValue", value: "Free" }] },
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
      ["toolactivated", "ui_run_steps"],
      ["toolcancel", "ui_run_steps"],
    ])
    const plan = await page.evaluate(() => window.__agent.list().find((entry) => entry.label === "Plan").value)
    assert.equal(plan, "team")
  })

  await check("unregistering removes every tool", async () => {
    await unregister()
    assert.equal(await page.evaluate(async () => (await document.modelContext.getTools()).length), 0)
  })

  await check("a prefix registers a second agent's tools beside the first's", async () => {
    await register()
    const tools = await page.evaluate(async () => {
      window.__unregisterBilling = window.__registerTools(window.__agent, { allow: () => true, prefix: "billing_" })
      while ((await document.modelContext.getTools()).length < 8) {
        await new Promise((resolve) => requestAnimationFrame(resolve))
      }
      const all = await document.modelContext.getTools()
      return {
        names: all.map((tool) => tool.name).filter((name) => name.startsWith("billing_")),
        description: all.find((tool) => tool.name === "billing_list_components").description,
      }
    })
    assert.deepEqual(tools.names.sort(), [
      "billing_find_components",
      "billing_get_user_changes",
      "billing_list_components",
      "billing_run_steps",
    ])
    assert.match(tools.description, /^Rarely needed: billing_run_steps finds/)
    const [found] = await execute("billing_find_components", { text: "Plan" })
    assert.equal(found.label, "Plan")
    await page.evaluate(() => window.__unregisterBilling())
    await unregister()
  })

  await check("the page threw no errors", async () => {
    assert.deepEqual(errors, [])
  })
}

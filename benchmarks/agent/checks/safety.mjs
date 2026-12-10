// What the app sees of an agent's changes, and what it keeps from one, on the react-zag-safety screen.
import assert from "node:assert/strict"
import { valueAt } from "./result.mjs"

export default async function ({ open, check }) {
  const view = await open({ screen: "react-zag-safety", agent: "" })
  const { page, run, list } = view
  const log = () => page.evaluate(() => window.__log)

  await check('changes made through api methods that take a reason report "agent"', async () => {
    const result = await run(
      { ref: "Help", action: "open", value: "FAQ" },
      { ref: "Sections", action: "setValue", value: "Danger zone" },
      { ref: "Sections", action: "setValue", value: "Account" },
    )
    assert.equal(result.ok, true, JSON.stringify(result.error ?? result.rejected))
    assert.deepEqual((await log()).reasons, ["accordion:agent", "tabs:agent", "tabs:agent"])
  })

  await check("expect checks a value without changing it, and a mismatch stops the steps after it", async () => {
    const passed = await run({ ref: "Sections", action: "expect", value: "Account" })
    assert.equal(passed.ok, true, JSON.stringify(passed.error))
    assert.deepEqual(passed.changed, [])
    const failed = await run(
      { ref: "Sections", action: "expect", value: "Danger zone" },
      { ref: "Sections", action: "setValue", value: "Danger zone" },
    )
    assert.equal(failed.ok, false)
    assert.equal(failed.error.step, 0)
    assert.match(failed.error.message, /not "Danger zone"/)
    assert.deepEqual(failed.done, [])
    assert.deepEqual((await log()).reasons, ["accordion:agent", "tabs:agent", "tabs:agent"])
    const secret = await run({ ref: "Password", action: "expect", value: "hunter2" })
    assert.equal(secret.ok, false)
    assert.match(secret.error.message, /marked secret/)
    assert.ok(!JSON.stringify(secret).includes("hunter2"))
  })

  await check("a password is filled but never read back, and isn't taken for a rejection", async () => {
    const entry = (await list()).find((one) => one.label === "Password")
    assert.equal(entry.value, "[redacted]")
    const result = await run({ ref: "Password", action: "setValue", value: "correct horse" })
    assert.equal(result.ok, true, JSON.stringify(result.rejected))
    assert.equal(valueAt(result, "Account › Password"), "[redacted]")
    assert.ok(!JSON.stringify(result).includes("correct horse"))
    assert.ok(!JSON.stringify(result).includes("hunter2"))
    assert.equal(await page.getByLabel("Password").inputValue(), "correct horse")
  })

  await check("a press marked data-agent-confirm needs the user when nothing allows it", async () => {
    const entry = (await list()).find((one) => one.label === "Delete project")
    assert.equal(entry.confirm, "Deletes the project and all its files")
    const result = await run({ ref: "Delete project", action: "press" })
    assert.equal(result.ok, false)
    assert.match(
      result.error.message,
      /^Approval required: "Deletes the project and all its files"\. Ask the user to press "Delete project"/,
    )
    assert.equal((await log()).deleted, 0)
  })

  await check(
    "registerTools registers four tools with the browser's agent, and its allow decides every step",
    async () => {
      const outcome = await page.evaluate(async () => {
        const tools = {}
        const asked = []
        let approve = false
        document.modelContext = { registerTool: (tool) => void (tools[tool.name] = tool) }
        const unregister = window.__registerTools(window.__agent, {
          allow: (step) => {
            asked.push([step.action, step.label, step.confirm ?? null, step.el?.textContent ?? null])
            return !step.confirm || approve
          },
        })
        const steps = { steps: [{ ref: "Delete project", action: "press" }] }
        const refused = await tools.ui_run_steps.execute(steps)
        approve = true
        const approved = await tools.ui_run_steps.execute(steps)
        const read = await tools.ui_list_components.execute({})
        unregister()
        delete document.modelContext
        return {
          names: Object.keys(tools).sort(),
          annotations: Object.fromEntries(Object.entries(tools).map(([name, tool]) => [name, tool.annotations])),
          refused,
          approved,
          asked,
          read: Array.isArray(read),
          deleted: window.__log.deleted,
        }
      })
      assert.deepEqual(outcome.names, [
        "ui_find_components",
        "ui_get_user_changes",
        "ui_list_components",
        "ui_run_steps",
      ])
      assert.equal(outcome.annotations.ui_get_user_changes.readOnlyHint, true)
      assert.equal(outcome.annotations.ui_run_steps.consequentialHint, true)
      assert.equal(outcome.annotations.ui_list_components.readOnlyHint, true)
      assert.equal(outcome.refused.ok, false)
      assert.equal(outcome.refused.error.message, "Not allowed: press on Delete project.")
      assert.equal(outcome.approved.ok, true, JSON.stringify(outcome.approved.error))
      assert.deepEqual(outcome.asked, [
        ["press", "Delete project", "Deletes the project and all its files", "Delete project"],
        ["press", "Delete project", "Deletes the project and all its files", "Delete project"],
      ])
      assert.equal(outcome.read, true)
      assert.equal(outcome.deleted, 1)
    },
  )

  await check("registerTools' changes tool lists what the user changed since its last call, once each", async () => {
    await page.evaluate(() => {
      window.__tools = {}
      document.modelContext = { registerTool: (tool) => void (window.__tools[tool.name] = tool) }
      window.__unregister = window.__registerTools(window.__agent, { allow: () => true })
      window.__probe = []
      window.__agent.subscribe((change) => window.__probe.push(change))
    })
    const takeChanges = () => page.evaluate(() => window.__tools.ui_get_user_changes.execute({}))

    // Changes arrive in order, so once the probe hears this tab change, the tool has everything before it
    const tabChangeTo = async (name, value) => {
      await page.evaluate(() => (window.__probe = []))
      await page.getByRole("tab", { name }).click()
      await page.waitForFunction(
        (value) => window.__probe.some((change) => change.label === "Sections" && change.value === value),
        value,
      )
    }

    await page.getByRole("tab", { name: "Danger zone" }).click()
    await tabChangeTo("Account", "account")
    await takeChanges()

    await page.getByRole("tab", { name: "Danger zone" }).click()
    await page.getByRole("tab", { name: "Account" }).click()
    await page.getByLabel("Password").fill("abc")
    await page.getByLabel("Password").fill("abcd")
    // The agent's own change, which act already returned to it
    await run({ ref: "Help", action: "setValue", value: "FAQ" })
    await tabChangeTo("Danger zone", "danger")

    const first = await takeChanges()
    assert.deepEqual(
      first.changes.map((change) => [change.label, change.key, change.previous, change.value]),
      [
        ["Password", "value", "[redacted]", "[redacted]"],
        ["Sections", "value", "account", "danger"],
      ],
    )
    assert.deepEqual(await takeChanges(), { changes: [] })
    await page.evaluate(() => {
      window.__unregister()
      delete document.modelContext
    })
  })

  await check("registerTools needs an allow, and does nothing without WebMCP", async () => {
    const outcome = await page.evaluate(() => {
      let threw = false
      try {
        window.__registerTools(window.__agent, {})
      } catch {
        threw = true
      }
      const unregister = window.__registerTools(window.__agent, { allow: () => true })
      return { threw, unregister: typeof unregister }
    })
    assert.deepEqual(outcome, { threw: true, unregister: "function" })
  })

  await check(
    "registerTools stops asking when the browser's agent cancels a call, and returns what threw as a result",
    async () => {
      // Start on Danger zone, where the press is, so nothing opens before the cancel: a step that ran after it
      // would show as the Account tab.
      const reset = await run({ ref: "Sections", action: "setValue", value: "Danger zone" })
      assert.equal(reset.ok, true, JSON.stringify(reset.error))
      const outcome = await page.evaluate(async () => {
        const tools = {}
        const options = []
        let waited
        document.modelContext = {
          registerTool: (tool, given) => {
            tools[tool.name] = tool
            options.push(given)
          },
          waitForToolsUntil: (promise) => void (waited = promise),
        }
        let asked = 0
        let signal
        const unregister = window.__registerTools(window.__agent, {
          // Never answers, like a prompt the user left open.
          allow: (_step, context) => {
            asked++
            signal = context.signal
            return new Promise(() => {})
          },
          debugging: true,
          exposedTo: ["https://embed.example"],
        })
        const controller = new AbortController()
        const call = tools.ui_run_steps.execute(
          {
            steps: [
              { ref: "Delete project", action: "press" },
              { ref: "Sections", action: "setValue", value: "Account" },
            ],
          },
          { signal: controller.signal },
        )
        await new Promise((resolve) => setTimeout(resolve, 50))
        controller.abort()
        const cancelled = await call
        const thrown = await tools.ui_run_steps.execute(null)
        const settled = waited instanceof Promise && (await waited, true)
        unregister()
        delete document.modelContext
        return {
          cancelled,
          thrown,
          asked,
          aborted: signal?.aborted ?? null,
          debugging: Object.values(tools).map((tool) => tool.annotations.debugging),
          exposedTo: options.map((given) => given.exposedTo),
          unregistered: options.every((given) => given.signal.aborted),
          settled,
          deleted: window.__log.deleted,
          section: document.querySelector('[aria-label="Sections"] [aria-selected="true"]')?.textContent ?? null,
        }
      })
      assert.equal(outcome.cancelled.ok, false)
      assert.equal(outcome.cancelled.error.step, 0)
      assert.match(outcome.cancelled.error.message, /^Cancelled: press on Delete project/)
      assert.equal(outcome.asked, 1)
      assert.equal(outcome.aborted, true)
      assert.equal(outcome.thrown.ok, false)
      assert.equal(typeof outcome.thrown.error.message, "string")
      assert.deepEqual(outcome.debugging, [true, true, true, true])
      assert.deepEqual(outcome.exposedTo, Array(4).fill(["https://embed.example"]))
      assert.equal(outcome.unregistered, true)
      assert.equal(outcome.settled, true)
      assert.equal(outcome.deleted, 1)
      assert.equal(outcome.section, "Danger zone")
    },
  )

  await check("the page threw no errors", async () => assert.deepEqual(view.errors, []))
  await page.close()
}

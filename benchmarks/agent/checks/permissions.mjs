// Who decides an agent's step, and what it can't change, on the react-zag-permissions screen.
import assert from "node:assert/strict"

export default async function ({ open, check }) {
  const view = await open({ screen: "react-zag-permissions", agent: "", timeout: "400" })
  const { page, act, snapshot } = view
  const warnings = []
  page.on("console", (message) => message.type() === "warning" && warnings.push(message.text()))
  const log = () => page.evaluate(() => window.__log)
  const selected = () =>
    page.evaluate(() => document.querySelector('[aria-label="Pages"] [aria-selected="true"]')?.textContent)
  // A step on the second bridge, whose person answers through `answer`, as a string of JavaScript.
  const asPerson = (answer, ...steps) =>
    page.evaluate(
      async ([answer, steps]) => {
        const asked = []
        let signal
        window.__person = (step, context) => {
          asked.push(step.confirm ?? null)
          signal = context.signal
          return new Function("step", answer)(step)
        }
        const result = await window.__personAgent.act({ steps })
        delete window.__person
        return { result, asked, aborted: signal?.aborted ?? null }
      },
      [answer, steps],
    )

  await check("disabled, read-only and inert components are listed as such and refuse every change", async () => {
    const entries = await snapshot()
    const byLabel = (label) => entries.find((entry) => entry.label === label)
    assert.equal(byLabel("Beta features").disabled, true)
    assert.deepEqual(byLabel("Beta features").actions, [])
    assert.equal(byLabel("Project ID").readOnly, true)
    assert.equal(byLabel("Behind").disabled, true)
    for (const [step, message] of [
      [{ ref: "Beta features", action: "setChecked", args: [true] }, /^Beta features is disabled/],
      [{ ref: "Project ID", action: "setValue", args: ["prj_999"] }, /^Project ID is read-only/],
      [{ ref: "Behind", action: "press" }, /^Behind is disabled/],
    ]) {
      const result = await act(step)
      assert.equal(result.ok, false)
      assert.match(result.error.message, message)
    }
    assert.equal((await log()).beta, false)
    assert.equal(await page.getByLabel("Project ID").inputValue(), "prj_123")
    const read = await act({ ref: "Beta features", action: "expect", args: [false] })
    assert.equal(read.ok, true, JSON.stringify(read.error))
  })

  await check("a marked option counts while its list is closed, and an unmarked one needs no one", async () => {
    const pro = await act({ ref: "Plan", action: "setValue", args: ["Pro"] })
    assert.equal(pro.ok, true, JSON.stringify(pro.error))
    const enterprise = await act({ ref: "Plan", action: "setValue", args: ["Enterprise"] })
    assert.equal(enterprise.ok, false)
    assert.equal(
      enterprise.error.message,
      'Needs a person: "Costs $500 a month". Ask them to change "Plan" themselves.',
    )
    assert.equal((await log()).plan, "pro")
  })

  await check("a marked tab stays closed, and a step behind it carries every mark it touches", async () => {
    const holder = (await snapshot()).find((entry) => entry.label === "Card holder")
    assert.equal(holder.confirm, "Changes the name on the card; Shows the card on file")
    const result = await act({ ref: "Card holder", action: "setValue", args: ["Grace Hopper"] })
    assert.equal(result.ok, false)
    assert.match(result.error.message, /^Needs a person: "Changes the name on the card; Shows the card on file"/)
    assert.equal(await selected(), "Profile")
  })

  await check("a refused menu item closes the menu the step opened", async () => {
    const result = await act({ ref: "Project actions", action: "press", args: ["Archive"] })
    assert.equal(result.ok, false)
    assert.match(result.error.message, /^Needs a person: "Archives the project"/)
    assert.equal((await log()).archived, 0)
    const menu = (await snapshot()).find((entry) => entry.label === "Project actions")
    assert.equal(menu.open, false)
    const renamed = await act({ ref: "Project actions", action: "press", args: ["Rename"] })
    assert.equal(renamed.ok, true, JSON.stringify(renamed.error))
    assert.equal((await log()).renamed, 1)
  })

  await check("the person's no fails the step with what they refused, and their yes runs it", async () => {
    const step = { ref: "Plan", action: "setValue", args: ["Enterprise"] }
    const no = await asPerson("return false", step)
    assert.equal(no.result.ok, false)
    assert.equal(no.result.error.message, 'The person said no to "Costs $500 a month".')
    assert.deepEqual(no.asked, ["Costs $500 a month"])
    const yes = await asPerson("return true", step)
    assert.equal(yes.result.ok, true, JSON.stringify(yes.result.error))
    assert.equal((await log()).plan, "enterprise")
  })

  await check("a step nobody answers in time fails, and the signal allow got aborts", async () => {
    const outcome = await asPerson("return new Promise(() => {})", {
      ref: "Card holder",
      action: "setValue",
      args: ["Grace Hopper"],
    })
    assert.equal(outcome.result.ok, false)
    assert.match(outcome.result.error.message, /^Nobody answered in time: setValue on Card holder/)
    assert.equal(outcome.aborted, true)
    assert.equal(await selected(), "Profile")
  })

  await check("a call waits while the one before it waits for a person", async () => {
    const order = await page.evaluate(async () => {
      const order = []
      window.__person = () => new Promise((resolve) => setTimeout(() => resolve(true), 150))
      const first = window.__personAgent
        .act({ steps: [{ ref: "Project actions", action: "press", args: ["Archive"] }] })
        .then(() => order.push("first"))
      const second = window.__personAgent
        .act({ steps: [{ ref: "Plan", action: "setValue", args: ["Free"] }] })
        .then(() => order.push("second"))
      await Promise.all([first, second])
      delete window.__person
      return order
    })
    assert.deepEqual(order, ["first", "second"])
    assert.equal((await log()).archived, 1)
    assert.equal((await log()).plan, "free")
  })

  await check("a misspelled mark logs a warning with the mark it meant", async () => {
    assert.ok(
      warnings.some((text) => text.includes("data-agent-confim isn't a mark") && text.includes("data-agent-confirm")),
      warnings.join("\n"),
    )
  })

  await check("the page threw no errors", async () => assert.deepEqual(view.errors, []))
  await page.close()
}

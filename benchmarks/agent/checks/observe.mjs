// What agent.subscribe reports as the user, the app and the agent change the react-zag-components screen.
import assert from "node:assert/strict"
import { valueAt } from "./result.mjs"

export default async function ({ open, check }) {
  const view = await open({ screen: "react-zag-components", agent: "" })
  const { page, run } = view
  // The screen leaves the slider unstyled, at no height, so a pointer can't reach it
  await page.addStyleTag({
    content: "[data-slider-control]{position:relative;height:20px} [data-slider-thumb]{width:16px;height:16px}",
  })
  await page.evaluate(() => {
    window.__heard = []
    window.__stopHearing = window.__agent.subscribe((change) => window.__heard.push(change))
    // Keeps listening after the check's own listener stops
    window.__probe = []
    window.__agent.subscribe((change) => window.__probe.push(change))
  })

  // Changes arrive in order, so once one for `label` is heard, everything before it has been too
  const heardUntil = async (label) => {
    await page.waitForFunction((label) => window.__heard.some((change) => change.label === label), label)
    return page.evaluate(() => window.__heard.splice(0))
  }
  const heardFor = async (label) => (await heardUntil(label)).filter((change) => change.label === label)

  await check("the user's change is heard with the value before and after", async () => {
    const { ref } = (await view.list()).find((entry) => entry.label === "Plan")
    await page.getByText("Pro", { exact: true }).click()
    assert.deepEqual(await heardFor("Plan"), [
      { ref, kind: "radio-group", label: "Plan", key: "value", previous: null, value: "pro", source: "user" },
    ])
  })

  await check("a run step's change is the agent's", async () => {
    await run({ ref: "Rating", action: "setValue", value: 4 })
    const [change] = await heardFor("Rating")
    assert.equal(change.source, "agent")
    assert.equal(change.value, 4)
  })

  await check("a drag is heard once, when the pointer lifts", async () => {
    const control = await page.locator("[data-slider-control]").first().boundingBox()
    const y = control.y + control.height / 2
    await page.mouse.move(control.x + control.width * 0.3, y)
    await page.mouse.down()
    await page.mouse.move(control.x + control.width * 0.4, y)
    await page.mouse.move(control.x + control.width * 0.5, y)
    await page.mouse.move(control.x + control.width * 0.6, y)
    await page.mouse.up()
    const changes = await heardFor("Volume")
    assert.equal(changes.length, 1, JSON.stringify(changes))
    assert.equal(changes[0].previous, 20)
    assert.equal(changes[0].value, 60)
  })

  await check("the app's own change is heard", async () => {
    await page.getByRole("button", { name: "Add sample files" }).click()
    const [change] = await heardFor("Attachments")
    assert.deepEqual(change.value, ["notes.txt", "photo.png"])
    assert.equal(change.source, "user")
  })

  await check("an edit is heard once it commits, not while it's typed", async () => {
    await page.getByRole("button", { name: "Board title" }).click()
    await page.getByRole("textbox", { name: "Board title" }).fill("Roadmap")
    await page.keyboard.press("Enter")
    // A draft heard while typing would come before the commit
    const changes = await heardFor("Board title")
    assert.deepEqual(
      changes.map((change) => [change.previous, change.value]),
      [["Untitled", "Roadmap"]],
    )
  })

  await check("a plain field is heard as it's typed in", async () => {
    await page.getByRole("button", { name: "Advanced options" }).click()
    const [opened] = await heardFor("Advanced options")
    assert.deepEqual([opened.key, opened.value], ["open", true])
    await page.getByLabel("Proxy URL").fill("http://proxy")
    const [change] = await heardFor("Proxy URL")
    assert.deepEqual([change.kind, change.previous, change.value], ["field", "", "http://proxy"])
  })

  await check("typing in a password input isn't heard, since its value is never read", async () => {
    await page.getByLabel("New password").fill("hunter2")
    // The agent's change comes after anything the typing reported
    await run({ ref: "Rating", action: "setValue", value: 5 })
    const changes = await heardUntil("Rating")
    assert.deepEqual(
      changes.map((change) => change.label),
      ["Rating"],
    )
  })

  await check("nothing is heard once it stops", async () => {
    await page.evaluate(() => window.__stopHearing())
    await page.getByText("Team", { exact: true }).click()
    await page.waitForFunction(() =>
      window.__probe.some((change) => change.label === "Plan" && change.value === "team"),
    )
    assert.deepEqual(await page.evaluate(() => window.__heard), [])
  })

  // The user picks a plan; waits until the listener that never stops hears it
  const pickPlan = async (name) => {
    await page.evaluate(() => (window.__probe = []))
    await page.getByText(name, { exact: true }).click()
    await page.waitForFunction(
      (value) => window.__probe.some((change) => change.label === "Plan" && change.value === value),
      name.toLowerCase(),
    )
  }

  await check("a step on a value the user changed since the agent read it fails once, then runs", async () => {
    await view.list()
    await pickPlan("Pro")

    const first = await run({ ref: "Plan", action: "setValue", value: "Free" })
    assert.equal(first.ok, false)
    assert.equal(
      first.error.message,
      'Plan is now "pro", changed since you last read it. If the task still wants this, run the step again.',
    )

    const second = await run({ ref: "Plan", action: "setValue", value: "Free" })
    assert.equal(second.ok, true, JSON.stringify(second.error))
    assert.equal(valueAt(second, "Plan"), "free")
  })

  await check("taking the user's changes counts as reading them", async () => {
    await page.evaluate(() => (window.__tracker = window.__agent.trackChanges()))
    await pickPlan("Team")

    const { changes } = await page.evaluate(() => window.__tracker.take())
    assert.deepEqual(
      changes.filter((change) => change.label === "Plan").map((change) => [change.previous, change.value]),
      [["free", "team"]],
    )
    const result = await run({ ref: "Plan", action: "setValue", value: "Pro" })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    await page.evaluate(() => window.__tracker.stop())
  })

  await check("the page threw no errors", async () => {
    assert.deepEqual(view.errors, [])
  })
}

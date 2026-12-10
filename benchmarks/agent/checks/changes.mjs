// What the agent hears as the user and its own steps change the settings screen, for each framework's batching.
import assert from "node:assert/strict"
import { valueAt, changeAt } from "./result.mjs"

export default async function ({ open, check, framework }) {
  const view = await open({ screen: `${framework}-zag`, agent: "", panels: "keep" })
  const { page, run } = view
  await page.evaluate(() => {
    window.__heard = []
    window.__stopHearing = window.__agent.subscribe((change) => window.__heard.push(change))
  })

  // Waits for `label` to be heard at `value`, then returns its changes and forgets everything heard so far
  const waitForValue = async (label, value) => {
    await page.waitForFunction(
      ([label, value]) => window.__heard.some((change) => change.label === label && change.value === value),
      [label, value],
    )
    const heard = await page.evaluate(() => window.__heard.splice(0))
    return heard.filter((change) => change.label === label)
  }

  // The user picks a visibility from the select
  const pickVisibility = async (name) => {
    await page.getByRole("tab", { name: "General" }).click()
    await page.getByRole("combobox", { name: "Visibility" }).click()
    await page.getByRole("option", { name }).click()
  }

  await check("the user's pick is heard with the value before and after", async () => {
    const { ref } = (await view.list()).find((entry) => entry.label === "Visibility")
    await pickVisibility("Public")
    const [change] = await waitForValue("Visibility", "Public")
    assert.deepEqual(change, {
      ref,
      kind: "select",
      label: "Visibility",
      sections: ["General"],
      key: "value",
      previous: "Private",
      value: "Public",
      source: "user",
    })
  })

  await check("the user's typing is heard on a plain field", async () => {
    await page.getByLabel("Project name").fill("Zeus")
    const changes = await waitForValue("Project name", "Zeus")
    assert.equal(changes.at(-1).value, "Zeus")
    assert.equal(changes.at(-1).source, "user")
  })

  await check("a switch the user flips is heard", async () => {
    await page.getByRole("tab", { name: "Notifications" }).click()
    await page.getByRole("button", { name: "Email" }).click()
    await page.getByText("Mentions", { exact: true }).click()
    const [change] = await waitForValue("Mentions", false)
    assert.deepEqual([change.key, change.previous, change.value, change.source], ["checked", true, false, "user"])
  })

  await check("a run step's change is the agent's, and the result has the new value", async () => {
    // The user changed Visibility since the agent last read it
    await view.list()
    const result = await run({ ref: "Visibility", action: "setValue", value: "Internal" })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.equal(changeAt(result, "General › Visibility")?.value, "Internal")
    const [change] = await waitForValue("Visibility", "Internal")
    assert.equal(change.source, "agent")
    assert.equal(change.value, "Internal")
  })

  await check("a step on a value the user changed since the agent read it fails once, then runs", async () => {
    await view.list()
    await pickVisibility("Private")
    await waitForValue("Visibility", "Private")

    const first = await run({ ref: "Visibility", action: "setValue", value: "Public" })
    assert.equal(first.ok, false)
    assert.equal(
      first.error.message,
      'Visibility is now "Private", changed since you last read it. If the task still wants this, run the step again.',
    )

    const second = await run({ ref: "Visibility", action: "setValue", value: "Public" })
    assert.equal(second.ok, true, JSON.stringify(second.error))
    assert.equal(valueAt(second, "General › Visibility"), "Public")
  })

  await check("taking the user's changes counts as reading them", async () => {
    await page.evaluate(() => (window.__tracker = window.__agent.trackChanges()))
    await pickVisibility("Internal")
    await waitForValue("Visibility", "Internal")

    const { changes } = await page.evaluate(() => window.__tracker.take())
    assert.deepEqual(
      changes.filter((change) => change.label === "Visibility").map((change) => [change.previous, change.value]),
      [["Public", "Internal"]],
    )
    const result = await run({ ref: "Visibility", action: "setValue", value: "Private" })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    await page.evaluate(() => window.__tracker.stop())
  })

  await check("nothing is heard once it stops", async () => {
    await page.evaluate(() => {
      window.__stopHearing()
      window.__heard = []
      // Keeps listening, to know when the click below has been reported
      window.__probe = []
      window.__agent.subscribe((change) => window.__probe.push(change))
    })
    // The agent's steps opened the General tab
    await page.getByRole("tab", { name: "Notifications" }).click()
    await page.getByText("Mentions", { exact: true }).click()
    await page.waitForFunction(() => window.__probe.some((change) => change.label === "Mentions"))
    assert.deepEqual(await page.evaluate(() => window.__heard), [])
  })

  await check("the page threw no errors", async () => assert.deepEqual(view.errors, []))
  await page.close()
}

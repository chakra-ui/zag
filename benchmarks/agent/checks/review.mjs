// A user's edit survives a batch, an agent stays in its root, shared labels keep their values, and destroy ends it.
import assert from "node:assert/strict"
import { valueAt } from "./result.mjs"

export default async function ({ open, check }) {
  const view = await open({ screen: "react-zag", agent: "", panels: "keep" })
  const { page } = view
  const projectName = page.getByRole("textbox", { name: "Project name" })

  // Types like a user, outside any agent call
  const typeName = async (text) => {
    await projectName.fill(text)
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  }

  await check("an earlier step doesn't hide the user's edit from a later one", async () => {
    await view.list()
    await typeName("Mine")
    const result = await view.run(
      { ref: "Visibility", action: "setValue", value: "Public" },
      { ref: "Project name", action: "setValue", value: "Theirs" },
    )
    assert.equal(result.ok, false)
    assert.equal(result.error.step, 1)
    assert.match(result.error.message, /changed since you last read it/)
    assert.equal(await projectName.inputValue(), "Mine")
  })

  await check("a step rechecks its value after waiting for approval", async () => {
    await view.list()
    const result = await page.evaluate(() =>
      window.__agent.run(
        { steps: [{ ref: "Project name", action: "setValue", value: "Theirs" }] },
        {
          allow: () => {
            // The user edits the field while the prompt is open
            const input = document.querySelector("input[id]")
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, "Typed meanwhile")
            input.dispatchEvent(new Event("input", { bubbles: true }))
            return new Promise((resolve) => setTimeout(() => resolve(true), 50))
          },
        },
      ),
    )
    assert.equal(result.ok, false)
    assert.match(result.error.message, /changed since you last read it/)
    assert.equal(await projectName.inputValue(), "Typed meanwhile")
  })

  await check("an edit made while an earlier step is busy isn't overwritten", async () => {
    await page.evaluate(() => {
      const button = document.createElement("button")
      button.id = "slow"
      button.textContent = "Slow"
      button.onclick = () => {
        button.setAttribute("aria-busy", "true")
        setTimeout(() => button.removeAttribute("aria-busy"), 600)
      }
      document.querySelector("main").append(button)
    })
    await typeName("Before")
    await view.list()
    const running = view.run(
      { ref: "Slow", action: "press" },
      { ref: "Project name", action: "setValue", value: "Theirs" },
    )
    await page.waitForSelector("#slow[aria-busy]")
    await typeName("Typed while busy")
    const result = await running
    assert.equal(result.ok, false)
    assert.equal(result.error.step, 1)
    assert.match(result.error.message, /changed since you last read it/)
    assert.equal(await projectName.inputValue(), "Typed while busy")
    await page.evaluate(() => document.getElementById("slow").remove())
  })

  await check("a field the app changed after the user's edit during a busy step isn't overwritten", async () => {
    await page.evaluate(() => {
      const box = document.createElement("div")
      box.id = "dependent"
      box.innerHTML = `<input aria-label="Source" value=""><input aria-label="Mirror" value="">`
      const [source, mirror] = box.querySelectorAll("input")
      source.addEventListener("input", () => (mirror.value = `from ${source.value}`))
      const button = document.createElement("button")
      button.textContent = "Slow"
      button.onclick = () => {
        button.setAttribute("aria-busy", "true")
        setTimeout(() => button.removeAttribute("aria-busy"), 600)
      }
      box.append(button)
      document.querySelector("main").append(box)
    })
    await view.list()
    const running = view.run({ ref: "Slow", action: "press" }, { ref: "Mirror", action: "setValue", value: "Theirs" })
    await page.waitForSelector("#dependent button[aria-busy]")
    await page.getByRole("textbox", { name: "Source" }).fill("user")
    const result = await running
    assert.equal(result.ok, false)
    assert.equal(result.error.step, 1)
    assert.equal(await page.getByRole("textbox", { name: "Mirror" }).inputValue(), "from user")
    await page.evaluate(() => document.getElementById("dependent").remove())
  })

  await check("a field the app refreshed on its own during a busy step isn't overwritten", async () => {
    await page.evaluate(() => {
      const box = document.createElement("div")
      box.id = "refreshed"
      box.innerHTML = `<input aria-label="Rate" value="1.00"><button>Fetch</button>`
      const [rate, button] = [box.querySelector("input"), box.querySelector("button")]
      button.onclick = () => {
        button.setAttribute("aria-busy", "true")
        // The app refreshes the rate while the request runs, with no user input
        setTimeout(() => (rate.value = "1.25"), 200)
        setTimeout(() => button.removeAttribute("aria-busy"), 500)
      }
      document.querySelector("main").append(box)
    })
    await view.list()
    const result = await view.run({ ref: "Fetch", action: "press" }, { ref: "Rate", action: "setValue", value: "2.00" })
    assert.equal(result.ok, false)
    assert.equal(result.error.step, 1)
    assert.match(result.error.message, /changed since you last read it/)
    assert.equal(await page.getByRole("textbox", { name: "Rate" }).inputValue(), "1.25")
    await page.evaluate(() => document.getElementById("refreshed").remove())
  })

  await check("a scoped agent presses an approved item in a menu portaled out of its root", async () => {
    const result = await page.evaluate(async () => {
      // Marks the menu's items as needing approval once it opens, so the step asks again before pressing one
      const mark = () =>
        document
          .querySelectorAll("[role='menuitem']")
          .forEach((item) => item.checkVisibility() && item.setAttribute("data-agent-confirm", "Change role"))
      const observer = new MutationObserver(mark)
      observer.observe(document.body, { childList: true, subtree: true, attributeFilter: ["data-state", "hidden"] })
      mark()
      const members = document.querySelectorAll("[role='tabpanel']")[1]
      const agent = window.__createAgent({ root: members })
      const steps = (item) => ({ steps: [{ ref: "Priya Shah", action: "press", value: item }] })
      const first = await agent.run(steps("Make admin"), { allow: () => true })
      const back = await agent.run(steps("Make member"), { allow: () => true })
      agent.destroy()
      observer.disconnect()
      document
        .querySelectorAll("[data-agent-confirm='Change role']")
        .forEach((item) => item.removeAttribute("data-agent-confirm"))
      return { first, back }
    })
    assert.equal(result.first.ok, true, JSON.stringify(result.first))
    assert.equal(result.back.ok, true, JSON.stringify(result.back))
  })

  await check("a step fails when its target turned disabled while it waited for approval", async () => {
    await view.list()
    const result = await page.evaluate(() =>
      window.__agent.run(
        { steps: [{ ref: "Project name", action: "setValue", value: "Theirs" }] },
        {
          allow: () => {
            document.querySelector("input[id]").disabled = true
            return true
          },
        },
      ),
    )
    await page.evaluate(() => (document.querySelector("input[id]").disabled = false))
    assert.equal(result.ok, false)
    assert.match(result.error.message, /disabled/)
  })

  await check("an agent with a root lists and acts only inside it", async () => {
    const labels = await page.evaluate(() => {
      window.__scoped = window.__createAgent({ root: () => document.querySelector("[role='tabpanel']") })
      return window.__scoped.list().map((entry) => entry.label)
    })
    assert.deepEqual(labels, ["Project name", "Visibility"])

    const result = await page.evaluate(() =>
      window.__scoped.run({ steps: [{ ref: "Save settings", action: "press" }] }),
    )
    assert.equal(result.ok, false)
  })

  await check("a root's popup portaled out of it still counts as inside", async () => {
    const result = await page.evaluate(() =>
      window.__scoped.run({ steps: [{ ref: "Visibility", action: "setValue", value: "Private" }] }),
    )
    assert.equal(result.ok, true, JSON.stringify(result))
    assert.equal(valueAt(result, "General › Visibility"), "Private")
  })

  await check("controls with one label and no row keep their own values, by ref", async () => {
    await page.evaluate(() => {
      const group = document.createElement("div")
      group.id = "shared-labels"
      group.innerHTML = `<input aria-label="Enabled" value="a"><input aria-label="Enabled" value="b">`
      document.querySelector("main").append(group)
    })
    const [first, second] = (await view.list()).filter((entry) => entry.label === "Enabled")
    const result = await view.run({ ref: first.ref, action: "setValue", value: "changed" })
    assert.equal(result.ok, true, JSON.stringify(result))
    assert.deepEqual(result.values[first.ref], { kind: "field", label: "Enabled", value: "changed" })
    assert.deepEqual(result.values[second.ref], { kind: "field", label: "Enabled", value: "b" })
    assert.deepEqual(result.changed, [
      { ref: first.ref, kind: "field", label: "Enabled", key: "value", previous: "a", value: "changed" },
    ])
    await page.evaluate(() => document.getElementById("shared-labels").remove())
  })

  await check("destroy stops an agent's listeners and its view of the page", async () => {
    const listed = await page.evaluate(() => {
      const agent = window.__createAgent({})
      window.__heardAfterDestroy = []
      agent.subscribe((change) => window.__heardAfterDestroy.push(change))
      window.__destroyedLog = agent.trackChanges()
      agent.destroy()
      return agent.list().filter((entry) => entry.kind !== "field" && entry.kind !== "button").length
    })
    assert.equal(listed, 0)

    await typeName("After destroy")
    assert.deepEqual(await page.evaluate(() => window.__heardAfterDestroy), [])
    assert.deepEqual(await page.evaluate(() => window.__destroyedLog.take().changes), [])
  })

  await check("no page errors", async () => assert.deepEqual(view.errors, []))
}

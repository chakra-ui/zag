const screens = import.meta.glob<{ mount: (root: HTMLElement) => void }>("./screens/*.{ts,tsx}")
const params = new URLSearchParams(location.search)
const screen = params.get("screen") ?? "react-zag"
const load = screens[`./screens/${screen}.tsx`] ?? screens[`./screens/${screen}.ts`]

if (params.has("agent")) {
  const [{ createAgent, createTools, registerTools }, { allComponents }] = await Promise.all([
    import("@zag-js/agent"),
    import("@zag-js/agent/all"),
  ])
  const agent = createAgent({ components: allComponents })
  const tools = createTools(agent)
  Object.assign(window, {
    __agent: agent,
    __agentTools: tools.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })),
    __callTool: (name: string, input: unknown) => tools.find((tool) => tool.name === name)!.execute(input),
    // For the checks: more agents, like one scoped to a part of the page
    __createAgent: (options: object) => createAgent({ components: allComponents, ...options }),
    // For the checks: registers the tools with a stand-in for the browser's own agent.
    __registerTools: registerTools,
    // For the checks: a second agent whose user answers through window.__user, with ?timeout= in ms.
    __userAgent: createAgent({
      components: allComponents,
      allow: (step, context) => (window as any).__user?.(step, context) ?? false,
      timeout: Number(params.get("timeout")) || undefined,
    }),
  })
}

const label = params.get("label")
if (label) {
  const banner = document.createElement("div")
  banner.className = "banner"
  // Hidden from the accessibility tree, so no agent reads which run it is in.
  banner.setAttribute("aria-hidden", "true")
  banner.textContent = label
  document.body.prepend(banner)
}

const root = document.getElementById("root")!
if (load) {
  const { mount } = await load()
  mount(root)
  document.body.dataset.mounted = ""
} else {
  root.textContent = `No screen named ${screen}. Screens: ${Object.keys(screens)
    .map((file) => file.replace(/^.*\/|\.tsx?$/g, ""))
    .join(", ")}.`
}

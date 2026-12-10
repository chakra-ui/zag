import type { Agent, Allow } from "./agent"
import { agentTools, changesTool, type AgentTool } from "./tools"

/** Decides a step the browser's agent asks for. `signal` aborts when that agent cancels or nobody answers. */
export type WebMcpAllow = Allow

export interface RegisterToolsOptions {
  /** Asked for every step, and again when the button a step presses is marked `data-agent-confirm` */
  allow: WebMcpAllow
  /** Marks the tools as made for testing and developer tooling, so a person's own agent can leave them out */
  debugging?: boolean | undefined
  /** Secure origins, beside the page's own, that may see and call the tools */
  exposedTo?: string[] | undefined
}

/**
 * Registers the agent's tools, plus `changes`, with the browser's own agent through WebMCP, and does nothing where
 * the browser has no `document.modelContext`. Returns a function that unregisters them.
 *
 * @example
 * registerTools(agent, { allow: (step) => !step.confirm || confirm(step.confirm) })
 */
export function registerTools(agent: Agent, options: RegisterToolsOptions): VoidFunction {
  if (typeof options?.allow !== "function") {
    throw new Error("registerTools needs an `allow` that decides each step.")
  }

  const context = (globalThis.document as { modelContext?: ModelContext } | undefined)?.modelContext
  const controller = new AbortController()
  if (!context) return () => controller.abort()

  const changes = agent.trackChanges()
  controller.signal.addEventListener("abort", changes.stop, { once: true })

  async function execute(name: ToolName, input: any, call?: ToolContext) {
    const actOptions = { allow: options.allow, signal: call?.signal }
    try {
      if (name === "act") return await agent.act(input, actOptions)
      if (name === "query") return await agent.query(input, actOptions)
      if (name === "changes") return changes.take()
      return agent.snapshot()
    } catch (caught) {
      // A thrown call reaches the browser's agent without its message
      const message = String((caught as Error)?.message ?? caught)
      return name === "act" ? { ok: false, error: { step: 0, message } } : { error: message }
    }
  }

  function register(tool: (typeof tools)[number]) {
    const registration = {
      signal: controller.signal,
      ...(options.exposedTo ? { exposedTo: options.exposedTo } : {}),
    }
    const definition = {
      ...tool,
      annotations: annotationsOf(tool.name, options.debugging),
      execute: (input: unknown, call?: ToolContext) => execute(tool.name, input, call),
    }

    let pending: Promise<unknown>
    try {
      pending = Promise.resolve(context!.registerTool(definition, registration))
    } catch (error) {
      pending = Promise.reject(error)
    }

    return pending.catch((error: { name?: string }) => {
      // WebMCP turned off by policy, or unregistered before it finished, isn't a mistake; a taken name is
      if (error?.name === "NotAllowedError" || error?.name === "AbortError") return
      console.warn(`[@zag-js/agent] registerTools couldn't register ${tool.name}.`, error)
    })
  }

  const registered = tools.map(register)
  context.waitForToolsUntil?.(Promise.allSettled(registered))

  return () => controller.abort()
}

const tools = [...agentTools, changesTool]

type ToolName = AgentTool["name"]

function annotationsOf(name: ToolName, debugging: boolean | undefined) {
  return {
    // `query` isn't read-only: with `closed: true` it opens tabs and sections
    readOnlyHint: name === "snapshot" || name === "changes",
    // Labels and text come from the page, which can hold what its users wrote
    untrustedContentHint: true,
    consequentialHint: name === "act",
    ...(debugging ? { debugging: true } : {}),
  }
}

interface ModelContext {
  registerTool: (tool: object, options: { signal: AbortSignal; exposedTo?: string[] }) => Promise<void> | void
  waitForToolsUntil?: (promise: Promise<unknown>) => void
}

interface ToolContext {
  signal?: AbortSignal | undefined
}

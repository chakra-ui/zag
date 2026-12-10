import type { Agent, Allow } from "./agent"
import { createTools, type AgentTool } from "./tools"

export interface RegisterToolsOptions {
  /** Asked for every step, and again when a step presses a button marked `data-agent-confirm` */
  allow: Allow
  /** Marks the tools as made for testing and developer tooling, so a user's own agent can leave them out */
  debugging?: boolean | undefined
  /** Secure origins, beside the page's own, that may see and call the tools */
  exposedTo?: string[] | undefined
  /** Put before each name in place of `ui_`, like `"billing_"`, to register a second set beside the first */
  prefix?: string | undefined
}

/**
 * Registers the tools with the browser's agent through `document.modelContext`, and does nothing where the browser
 * has none. Returns a function that unregisters them.
 *
 * @example
 * registerTools(agent, { allow: (step) => !step.confirm || confirm(step.confirm) })
 */
export function registerTools(agent: Agent, options: RegisterToolsOptions): VoidFunction {
  // The browser's agent isn't the app's, so every step goes through the app's own decision
  if (typeof options?.allow !== "function") {
    throw new Error("registerTools needs an `allow` that decides each step.")
  }

  const context = (globalThis.document as { modelContext?: ModelContext } | undefined)?.modelContext
  const controller = new AbortController()
  if (!context) return () => controller.abort()

  const tools = createTools(agent, {
    allow: options.allow,
    signal: controller.signal,
    debugging: options.debugging,
    prefix: options.prefix,
  })

  function register(tool: AgentTool) {
    // WebMCP unregisters a tool when this signal aborts
    const registration = {
      signal: controller.signal,
      ...(options.exposedTo ? { exposedTo: options.exposedTo } : {}),
    }

    let pending: Promise<unknown>
    try {
      pending = Promise.resolve(context!.registerTool(tool, registration))
    } catch (error) {
      pending = Promise.reject(error)
    }

    return pending.catch((error: { name?: string }) => {
      // WebMCP turned off by policy, or unregistered before it finished, isn't a mistake; a taken name is
      if (error?.name === "NotAllowedError" || error?.name === "AbortError") return
      console.warn(`[@zag-js/agent] WebMCP refused the tool ${tool.name}.`, error)
    })
  }

  // Registered first: an optional call skips its arguments when the method is missing
  const registered = Promise.allSettled(tools.map(register))
  context.waitForToolsUntil?.(registered)

  return () => controller.abort()
}

interface ModelContext {
  registerTool: (tool: AgentTool, options: { signal: AbortSignal; exposedTo?: string[] }) => Promise<void> | void
  waitForToolsUntil?: (promise: Promise<unknown>) => void
}

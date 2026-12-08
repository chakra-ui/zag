import type { Agent, Allow } from "./agent"
import { agentTools } from "./tools"

interface ModelContext {
  registerTool: (tool: object, options: { signal: AbortSignal; exposedTo?: string[] }) => Promise<void> | void
  waitForToolsUntil?: (promise: Promise<unknown>) => void
}

/** What the browser's agent passes beside a call's input: a signal that aborts when it cancels the call. */
interface ToolContext {
  signal?: AbortSignal | undefined
}

/**
 * Decides a step the browser's agent asks for. `signal` aborts when that agent cancels the call or nobody answers in
 * time, so a prompt can close.
 */
export type WebMcpAllow = Allow

export interface RegisterToolsOptions {
  /** Asked for every step, and again when the button a step presses is marked `data-agent-confirm`. */
  allow: WebMcpAllow
  /**
   * Marks the tools as made for testing and developer tooling, not for a person's own agent, which can then leave
   * them out. Turn it on where the tools are there to check the page, like in development.
   */
  debugging?: boolean | undefined
  /** Secure origins, beside the page's own, that may see and call the tools, like a site that embeds this page. */
  exposedTo?: string[] | undefined
}

/**
 * Registers the agent's three tools with the browser's own agent through WebMCP,
 * `document.modelContext.registerTool`, where the browser has it, and does nothing where it doesn't.
 * Returns a function that unregisters them.
 *
 * You didn't write the browser's agent, so `allow` is required: it decides every step that agent asks
 * for, and again when the button a step presses is marked `data-agent-confirm`. When the bridge has an
 * `allow` of its own, a marked press needs both.
 *
 * A call the browser's agent cancels stops asking: a pending `allow` fails and no later step runs. A call that
 * throws comes back as a result with its message, since a thrown call reaches the browser's agent with none.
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

  const registered = agentTools.map((tool) => {
    const execute = async (input: any, call?: ToolContext) => {
      try {
        if (tool.name === "act") return await agent.act(input, { allow: options.allow, signal: call?.signal })
        if (tool.name === "query") return await agent.query(input, { allow: options.allow, signal: call?.signal })
        return agent.snapshot()
      } catch (caught) {
        const message = String((caught as Error)?.message ?? caught)
        return tool.name === "act" ? { ok: false, error: { step: 0, message } } : { error: message }
      }
    }
    // Registered right away, so the tools are there as soon as this returns; a throw joins the failures below.
    let pending: Promise<unknown>
    try {
      pending = Promise.resolve(
        context.registerTool(
          {
            ...tool,
            // Labels and text come from the page, which can hold what its users wrote, and act can press any
            // button, like one that deletes.
            annotations: {
              // A query with closed: true opens tabs and sections to read them, and `allow` decides each one.
              readOnlyHint: tool.name === "snapshot",
              untrustedContentHint: true,
              consequentialHint: tool.name === "act",
              ...(options.debugging ? { debugging: true } : {}),
            },
            execute,
          },
          { signal: controller.signal, ...(options.exposedTo ? { exposedTo: options.exposedTo } : {}) },
        ),
      )
    } catch (error) {
      pending = Promise.reject(error)
    }
    return pending.catch((error: { name?: string }) => {
      // A permissions policy that turns WebMCP off, or unregistering before the browser finished, isn't a
      // mistake. A tool name already taken, like from a second call, is.
      if (error?.name !== "NotAllowedError" && error?.name !== "AbortError") {
        console.warn(`[@zag-js/agent] registerTools couldn't register ${tool.name}.`, error)
      }
    })
  })
  // Tells the browser's agent to wait for the three before it reads the page's tools.
  context.waitForToolsUntil?.(Promise.allSettled(registered))
  return () => controller.abort()
}

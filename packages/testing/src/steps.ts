import type { ElementSnapshot, InteractionType } from "./types"

export interface Step {
  /** Like `Select(Country) › clickItem("Nigeria")` */
  title: string
  interactionType?: InteractionType | undefined
  status: "passed" | "failed"
  error?: string | undefined
}

export function formatArgs(args: unknown[]) {
  return args.map((arg) => (arg instanceof RegExp ? String(arg) : JSON.stringify(arg))).join(", ")
}

export function formatStep(step: Step) {
  const mark = step.status === "passed" ? "✓" : "✗"
  const type = step.interactionType ? ` [${step.interactionType}]` : ""
  return `${mark} ${step.title}${type}`
}

const SHOWN_ATTRS = /^(data-state|data-highlighted|data-disabled|data-focus|hidden|role|aria-.+)$/

export function formatPart(name: string, snapshots: ElementSnapshot[]) {
  if (snapshots.length === 0) return `${name}: not found`
  const el = snapshots[0]
  const attrs = Object.entries(el.attrs)
    .filter(([key]) => SHOWN_ATTRS.test(key))
    .map(([key, value]) => (value === "" ? key : `${key}="${value}"`))
  const flags = [el.visible ? "visible" : "hidden", el.focused ? "focused" : el.focusWithin ? "focus within" : null]
  if (el.checked != null) flags.push(el.checked === "mixed" ? "mixed" : el.checked ? "checked" : "unchecked")
  if (el.disabled) flags.push("disabled")
  if (el.name && el.name !== el.text) flags.push(`name=${JSON.stringify(el.name)}`)
  const count = snapshots.length > 1 ? ` (${snapshots.length} matches)` : ""
  return `${name}: <${el.tag}>${count} ${[...flags.filter(Boolean), ...attrs].join(" ")}`
}

/** Thrown when an action or assertion fails. The message carries the steps so far and the parts' state */
export interface ModelErrorOptions {
  message: string
  steps: Step[]
  /** The parts' state, one per line */
  parts: string
}

export class ModelError extends Error {
  readonly steps: Step[]
  readonly parts: string

  constructor({ message, steps, parts }: ModelErrorOptions) {
    super([message, "", "Steps:", ...steps.map((step) => `  ${formatStep(step)}`), "", "Parts:", parts].join("\n"))
    this.name = "ModelError"
    this.steps = steps
    this.parts = parts
  }
}

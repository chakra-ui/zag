import type { AccessibilityOptions, AccessibilityViolation } from "./types"

type Axe = typeof import("axe-core")

let axe: Promise<Axe> | undefined

/** Loads axe-core, an optional peer dependency */
export function loadAxe(): Promise<Axe> {
  axe ??= import("axe-core").then(
    (mod: any) => (mod.default ?? mod) as Axe,
    () => {
      axe = undefined
      throw new Error("checkAccessibility needs axe-core: install it as a dev dependency")
    },
  )
  return axe
}

export function axeRunOptions({ disableRules = [] }: AccessibilityOptions) {
  return { rules: Object.fromEntries(disableRules.map((id) => [id, { enabled: false }])) }
}

export function toViolations(
  violations: Array<{ id: string; impact?: string | null; help: string; nodes: Array<{ html: string }> }>,
): AccessibilityViolation[] {
  return violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact ?? null,
    help: violation.help,
    nodes: violation.nodes.map((node) => node.html),
  }))
}

export function formatViolations(violations: AccessibilityViolation[]) {
  return violations
    .map((violation) => {
      const nodes = violation.nodes.map((html) => `      ${html.length > 120 ? `${html.slice(0, 117)}...` : html}`)
      return [`  - ${violation.id} (${violation.impact ?? "unknown"}): ${violation.help}`, ...nodes].join("\n")
    })
    .join("\n")
}

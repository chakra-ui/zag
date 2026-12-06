import type { Codemod } from "./types"
import { v2 } from "./v2"

/** Every codemod the CLI can run, by name. Register a new one here */
export const codemods = {
  v2,
} satisfies Record<string, Codemod>

export type CodemodName = keyof typeof codemods

export function isCodemodName(name: string): name is CodemodName {
  return Object.hasOwn(codemods, name)
}

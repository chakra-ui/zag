import * as passwordInput from "@zag-js/password-input"
import { fillValue, REDACTED } from "../dom"
import { type AgentDescriptor, elementOf, labelOf, oneOf, toText } from "./shared"

const parts = passwordInput.anatomy.build()

export const passwordInputAgent: AgentDescriptor<passwordInput.Api> = {
  kind: "password-input",
  machine: passwordInput.machine,
  connect: passwordInput.connect,
  element: ({ scope }) => elementOf(scope, parts.input),
  name: ({ scope }) => labelOf(scope, parts.label),
  // Never read back, even while shown
  state: () => ({ value: REDACTED }),
  actions: {
    setValue: ({ scope, input }) => {
      const field = elementOf(scope, parts.input) as HTMLInputElement | null
      if (!field) throw new Error("The password input isn't on the page.")
      fillValue(field, toText(oneOf(input)))
    },
  },
}

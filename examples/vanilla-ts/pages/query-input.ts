import "@styles/global.css"
import "@styles/query-input.css"

import { nanoid } from "nanoid"
import { QueryInput } from "../src/query-input"

document.querySelectorAll<HTMLElement>(".query-input-root").forEach((rootEl) => {
  const queryInput = new QueryInput(rootEl, { id: nanoid() })
  queryInput.init()
})

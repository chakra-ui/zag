import { createCookieStorage } from "@zag-js/dom-query/storage"

export type Layouts = Record<string, number[]>

// A cookie, so the server renders the saved sizes on the first paint. One entry per set of panels.
export const layouts = createCookieStorage<Layouts>({
  key: "splitter-layouts",
  defaultValue: {},
})

import { createCookieStorage } from "@zag-js/dom-query/storage"

// A cookie, so the server renders the saved sizes on the first paint. One entry per set of panels.
export const layouts = createCookieStorage<Record<string, number[]>>({
  key: "splitter-layouts",
  defaultValue: {},
})

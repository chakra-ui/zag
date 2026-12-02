import { typeahead, type TypeaheadState } from "@zag-js/utils/search"

export interface SearchableItem {
  id: string
  textContent: string | null
  dataset?: any | undefined
}

export interface TypeaheadOptions {
  state: TypeaheadState
  activeId: string | null
  key: string
  timeout?: number | undefined
}

const getValueText = (el: SearchableItem) => el.dataset?.valuetext ?? el.textContent ?? ""

/** The item whose text starts with what the user typed, searching from the active one */
export function getByTypeahead<T extends SearchableItem>(items: T[], options: TypeaheadOptions) {
  const { state, activeId, key, timeout } = options
  const activeIndex = activeId ? items.findIndex((item) => item.id === activeId) : -1
  return typeahead({ state, key, items, activeIndex, timeout, itemToString: getValueText })
}

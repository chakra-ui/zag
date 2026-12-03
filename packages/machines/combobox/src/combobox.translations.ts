import type { Required } from "@zag-js/types"
import type { IntlTranslations } from "./combobox.types"

export const defaultTranslations: Required<IntlTranslations> = {
  triggerLabel: "Toggle suggestions",
  clearTriggerLabel: "Clear value",
  removeChipTriggerLabel: (label) => `Remove ${label}`,
  chipRemoved: (label) => `${label} removed`,
  resultsCount: (count) => (count === 1 ? "1 result" : `${count} results`),
  noResults: "No results",
  loading: "Loading results",
  highlightedItem: ({ label, selected }) => (selected ? `${label}, selected` : label),
  creatingItem: (inputValue) => `Creating "${inputValue}"`,
  createItemFailed: ({ inputValue }) => `Couldn't create "${inputValue}"`,
  maxSelectedReached: (max) => (max === 1 ? "Only 1 item can be selected" : `Only ${max} items can be selected`),
}

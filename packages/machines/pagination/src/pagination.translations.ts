import type { Required } from "@zag-js/types"
import type { IntlTranslations } from "./pagination.types"

export const defaultTranslations: Required<IntlTranslations> = {
  rootLabel: "pagination",
  firstTriggerLabel: "first page",
  previousTriggerLabel: "previous page",
  nextTriggerLabel: "next page",
  lastTriggerLabel: "last page",
  itemLabel({ page, totalPages }) {
    const isLastPage = totalPages > 1 && page === totalPages
    return `${isLastPage ? "last page, " : ""}page ${page}`
  },
}

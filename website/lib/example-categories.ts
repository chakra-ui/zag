// Server only: the demo gallery's components, in the same groups as the overview pages
import { componentGroups, otherGroup, utilityGroups } from "./component-groups"
import { getExampleGroups } from "./examples-index"

export const categoryLabels: string[] = [
  ...componentGroups,
  ...utilityGroups,
  otherGroup,
]

/** The sidebar's components: by group, then by title */
export function getSidebarGroups() {
  const items = getExampleGroups().map((group) => ({
    slug: group.slug,
    title: group.title,
    count: group.examples.length,
    category: group.group ?? otherGroup,
  }))
  return categoryLabels.flatMap((label) =>
    items.filter((item) => item.category === label),
  )
}

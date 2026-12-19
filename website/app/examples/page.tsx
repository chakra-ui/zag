import { redirect } from "next/navigation"
import { getSidebarGroups } from "lib/example-categories"

export default function ExamplesPage() {
  redirect(`/examples/${getSidebarGroups()[0].slug}`)
}

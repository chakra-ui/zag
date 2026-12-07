import { normalizeProps, useMachine } from "@zag-js/react"
import * as navigationMenu from "@zag-js/navigation-menu"
import { useId } from "react"
import { ViewportHeader } from "./examples/navigation-menu"

interface NavigationMenuProps extends Omit<navigationMenu.Props, "id"> {}

export function NavigationMenu(props: NavigationMenuProps) {
  const service = useMachine(navigationMenu.machine, {
    id: useId(),
    // Leaves room for the arrow between the header and the viewport
    positioning: { gutter: 16 },
    ...props,
  })

  const api = navigationMenu.connect(service, normalizeProps)

  return <ViewportHeader api={api} />
}

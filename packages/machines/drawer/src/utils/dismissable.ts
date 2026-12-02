import { isDismissedFromInside, type Dismissable } from "@zag-js/dom-query/dismissable"
import type { DrawerProps } from "../drawer.types"

// alert and non-modal drawers ignore outside presses by default
export function getDefaultDismissable(props: Partial<DrawerProps>): Dismissable {
  const closesOnOutside = props.modal !== false && props.role !== "alertdialog"
  return closesOnOutside ? true : isDismissedFromInside
}

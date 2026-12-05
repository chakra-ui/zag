import * as menu from "@zag-js/menu"
import * as menubar from "@zag-js/menubar"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useContext, useId } from "react"
import styles from "../styles/machines/menubar.module.css"
import {
  MenubarContext,
  MenuContent,
  MenuItems,
  menus,
} from "./examples/menubar"

type Placement = "bottom-start" | "right-start"

function Menu(props: (typeof menus)[number] & { placement: Placement }) {
  const menubarContext = useContext(MenubarContext)
  const service = useMachine(menu.machine, {
    id: useId(),
    menubar: menubarContext,
    positioning: { placement: props.placement },
  })
  const api = menu.connect(service, normalizeProps)
  return (
    <>
      <button className={styles.Trigger} {...api.getTriggerProps()}>
        {props.label}
      </button>
      <MenuContent api={api}>
        <MenuItems api={api} items={props.items} />
      </MenuContent>
    </>
  )
}

interface MenubarProps extends Omit<menubar.Props, "id"> {}

export function Menubar(props: MenubarProps) {
  const service = useMachine(menubar.machine, { id: useId(), ...props })
  const api = menubar.connect(service, normalizeProps)
  const placement =
    api.orientation === "vertical" ? "right-start" : "bottom-start"

  return (
    <MenubarContext.Provider value={api.getMenuContext()}>
      <div className={styles.Root} {...api.getRootProps()}>
        {menus.map((item) => (
          <Menu key={item.label} {...item} placement={placement} />
        ))}
      </div>
    </MenubarContext.Provider>
  )
}

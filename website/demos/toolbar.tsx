import * as toolbar from "@zag-js/toolbar"
import { LuLink } from "react-icons/lu"
import styles from "../styles/machines/toolbar.module.css"
import {
  alignItems,
  formatItems,
  Toggles,
  ToolbarButton,
  useToolbar,
} from "./examples/toolbar"

interface ToolbarProps extends Omit<toolbar.Props, "id"> {}

export function Toolbar(props: ToolbarProps) {
  const api = useToolbar(props)

  return (
    <div
      className={styles.Root}
      aria-label="Formatting"
      {...api.getRootProps()}
    >
      <Toggles toolbar={api} label="Text style" items={formatItems} multiple />
      <div className={styles.Separator} {...api.getSeparatorProps()} />
      <Toggles
        toolbar={api}
        label="Alignment"
        items={alignItems}
        defaultValue={["left"]}
        deselectable={false}
      />
      <div className={styles.Separator} {...api.getSeparatorProps()} />
      <ToolbarButton api={api} value="link" label="Insert link" icon={LuLink} />
      <a
        className={styles.Link}
        href="#history"
        {...api.getLinkProps({ value: "edited" })}
      >
        Edited 51m ago
      </a>
    </div>
  )
}

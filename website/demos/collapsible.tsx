import * as collapsible from "@zag-js/collapsible"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import { LuChevronDown, LuFileText } from "react-icons/lu"
import styles from "../styles/machines/collapsible.module.css"

interface CollapsibleProps extends Omit<collapsible.Props, "id"> {}

const files = [
  { name: "src/button.tsx", added: 12, removed: 4 },
  { name: "src/theme.css", added: 3, removed: 9 },
  { name: "README.md", added: 21, removed: 2 },
]

export function Collapsible(props: CollapsibleProps) {
  const service = useMachine(collapsible.machine, {
    id: useId(),
    ...props,
  })

  const api = collapsible.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <button className={styles.Trigger} {...api.getTriggerProps()}>
        {files.length} files changed
        <span className={styles.Indicator} {...api.getIndicatorProps()}>
          <LuChevronDown />
        </span>
      </button>
      <div className={styles.Content} {...api.getContentProps()}>
        <div className={styles.Files}>
          {files.map((file) => (
            <div key={file.name} className={styles.File}>
              <LuFileText className={styles.FileIcon} aria-hidden />
              <span className={styles.FileName}>{file.name}</span>
              <span className={styles.Added}>+{file.added}</span>
              <span className={styles.Removed}>−{file.removed}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

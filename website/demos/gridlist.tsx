import * as gridlist from "@zag-js/gridlist"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import styles from "../styles/machines/gridlist.module.css"
import { FileRow, files, type File } from "./examples/gridlist"

interface GridListProps extends Omit<
  gridlist.Props<File>,
  "id" | "collection"
> {}

const collection = gridlist.collection({
  items: files,
  itemToValue: (item) => item.id,
  itemToString: (item) => item.name,
})

export function GridList(props: GridListProps) {
  const service = useMachine(gridlist.machine as gridlist.Machine<File>, {
    id: useId(),
    collection,
    ...props,
  })
  const api = gridlist.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Files
      </label>
      <div className={styles.Content} {...api.getContentProps()}>
        {files.map((item) => (
          <FileRow
            key={item.id}
            api={api}
            item={item}
            onShare={() => {}}
            onDelete={() => {}}
          />
        ))}
      </div>
    </div>
  )
}

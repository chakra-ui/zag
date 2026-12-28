import { createListCollection } from "@zag-js/collection"
import * as dnd from "@zag-js/dnd"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import { LuGripVertical } from "react-icons/lu"
import styles from "../../styles/machines/dnd.module.css"
import { Button, Controls, Log, Logs, Stack } from "./shared"

const tasks = createListCollection({
  items: [
    { id: "review", name: "Review pull requests" },
    { id: "tests", name: "Fix the failing tests" },
    { id: "docs", name: "Update the docs" },
    { id: "release", name: "Publish the release" },
  ],
  itemToValue: (item) => item.id,
  itemToString: (item) => item.name,
})

export function DndSortableList() {
  const [list, setList] = useState(tasks)
  const [drop, setDrop] = useState<dnd.DropDetails>()

  const service = useMachine(dnd.machine, {
    id: useId(),
    orientation: "vertical",
    getValueText: (value) => list.stringify(value) ?? value,
    onDrop(details) {
      const { values, target, placement } = details
      if (placement === "on") return
      setDrop(details)
      setList((current) =>
        placement === "after"
          ? current.moveAfter(target, ...values)
          : current.moveBefore(target, ...values),
      )
    },
  })
  const api = dnd.connect(service, normalizeProps)

  return (
    <Stack align="center">
      <div {...api.getRootProps()} className={styles.Root}>
        <ul className={styles.List}>
          {list.items.map((item) => (
            <li key={item.id} className={styles.Item}>
              <div
                {...api.getDropIndicatorProps({
                  value: item.id,
                  placement: "before",
                })}
                className={styles.Indicator}
              />
              <div
                {...mergeProps(
                  api.getDraggableProps({ value: item.id }),
                  api.getDropTargetProps({ value: item.id }),
                )}
                className={styles.Row}
              >
                <span
                  {...api.getDragHandleProps({ value: item.id })}
                  className={styles.Handle}
                >
                  <LuGripVertical aria-hidden />
                </span>
                {item.name}
              </div>
              <div
                {...api.getDropIndicatorProps({
                  value: item.id,
                  placement: "after",
                })}
                className={styles.Indicator}
              />
            </li>
          ))}
        </ul>
      </div>
      <Controls>
        <Button
          disabled={!drop}
          onClick={() => {
            setList(tasks)
            setDrop(undefined)
          }}
        >
          Reset
        </Button>
      </Controls>
      <Logs>
        <Log
          label="onDrop"
          value={drop ? `${drop.source} ${drop.placement} ${drop.target}` : "—"}
        />
      </Logs>
    </Stack>
  )
}

export const dndExamples = {
  DndSortableList,
}

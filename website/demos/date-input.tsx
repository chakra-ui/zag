import * as dateInput from "@zag-js/date-input"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import { LuX } from "react-icons/lu"
import styles from "../styles/machines/date-input.module.css"

interface DateInputProps extends Omit<dateInput.Props, "id"> {}

export function DateInput(props: DateInputProps) {
  const service = useMachine(dateInput.machine, {
    id: useId(),
    locale: "en-US",
    ...props,
  })

  const api = dateInput.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Birth date
      </label>
      <div className={styles.Control} {...api.getControlProps()}>
        <div className={styles.SegmentGroup} {...api.getSegmentGroupProps()}>
          {api.getSegments().map((segment, i) => (
            <span
              key={i}
              className={styles.Segment}
              {...api.getSegmentProps({ segment })}
            >
              {segment.type === "literal"
                ? segment.text.replace(/\s/g, " ")
                : segment.text}
            </span>
          ))}
        </div>
        {api.value.length > 0 && (
          <button
            type="button"
            className={styles.ClearButton}
            aria-label="Clear date"
            onClick={() => api.clearValue()}
          >
            <LuX />
          </button>
        )}
      </div>
      <input {...api.getHiddenInputProps()} />
    </div>
  )
}

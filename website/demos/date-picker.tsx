import * as datePicker from "@zag-js/date-picker"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import { Field, Popover } from "./examples/date-picker"

interface DatePickerProps extends Omit<datePicker.Props, "id"> {}

export function DatePicker(props: DatePickerProps) {
  const service = useMachine(datePicker.machine, {
    id: useId(),
    locale: "en-US",
    ...props,
  })

  const api = datePicker.connect(service, normalizeProps)

  return (
    <>
      <Field api={api} label="Due date" />
      <Popover api={api} />
    </>
  )
}

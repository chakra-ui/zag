"use client"

import * as combobox from "@zag-js/combobox"
import * as dateInput from "@zag-js/date-input"
import * as datePicker from "@zag-js/date-picker"
import * as field from "@zag-js/field"
import { serializeForm } from "@zag-js/dom-query/form"
import * as fileUpload from "@zag-js/file-upload"
import * as numberInput from "@zag-js/number-input"
import * as pinInput from "@zag-js/pin-input"
import * as ratingGroup from "@zag-js/rating-group"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import * as select from "@zag-js/select"
import * as slider from "@zag-js/slider"
import * as zagSwitch from "@zag-js/switch"
import * as tagsInput from "@zag-js/tags-input"
import { useId, useState } from "react"
import "@styles/field.css"
import "@styles/combobox.css"
import "@styles/date-input.css"
import "@styles/date-picker.css"
import "@styles/file-upload.css"
import "@styles/number-input.css"
import "@styles/pin-input.css"
import "@styles/rating-group.css"
import "@styles/select.css"
import "@styles/slider.css"
import "@styles/switch.css"
import "@styles/tags-input.css"

function useField(props: Partial<field.Props> = {}) {
  const service = useMachine(field.machine, { id: useId(), ...props })
  return field.connect(service, normalizeProps)
}

function FieldStatus(props: { api: field.Api }) {
  const { api } = props
  const flags = ["touched", "dirty", "filled", "invalid"] as const
  return <output data-testid="status">{flags.filter((flag) => api[flag]).join(" ") || "pristine"}</output>
}

function Field(props: { api: field.Api; label: string; testId: string; error: string; children: React.ReactNode }) {
  const { api } = props
  return (
    <div {...api.getRootProps()} data-testid={props.testId}>
      <label {...api.getLabelProps()}>{props.label}</label>
      {props.children}
      <span {...api.getErrorTextProps()}>{props.error}</span>
      <FieldStatus api={api} />
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Single value
 * -----------------------------------------------------------------------------*/

function NumberField() {
  const fieldApi = useField({ required: true })
  const service = useMachine(numberInput.machine, { id: useId(), name: "quantity", field: fieldApi })
  const api = numberInput.connect(service, normalizeProps)
  return (
    <Field api={fieldApi} label="Quantity" testId="number-field" error="Enter a quantity.">
      <div {...api.getControlProps()}>
        <button {...api.getDecrementTriggerProps()}>-</button>
        <input {...api.getInputProps()} />
        <button {...api.getIncrementTriggerProps()}>+</button>
      </div>
      <input {...api.getHiddenInputProps()} />
    </Field>
  )
}

function PinField() {
  const fieldApi = useField({ required: true })
  const service = useMachine(pinInput.machine, { id: useId(), name: "code", count: 4, field: fieldApi })
  const api = pinInput.connect(service, normalizeProps)
  return (
    <Field api={fieldApi} label="Code" testId="pin-field" error="Enter the 4-digit code.">
      <div {...api.getControlProps()}>
        {api.items.map((index) => (
          <input key={index} {...api.getInputProps({ index })} />
        ))}
      </div>
      <input {...api.getHiddenInputProps()} />
    </Field>
  )
}

function RatingField() {
  const fieldApi = useField({ required: true })
  const service = useMachine(ratingGroup.machine, { id: useId(), name: "rating", count: 5, field: fieldApi })
  const api = ratingGroup.connect(service, normalizeProps)
  return (
    <Field api={fieldApi} label="Rating" testId="rating-field" error="Rate your stay.">
      <div {...api.getControlProps()}>
        {api.items.map((index) => (
          <span key={index} {...api.getItemProps({ index })}>
            {api.getItemState({ index }).highlighted ? "★" : "☆"}
          </span>
        ))}
      </div>
      <input {...api.getHiddenInputProps()} />
    </Field>
  )
}

function SwitchField() {
  const fieldApi = useField({ required: true })
  const service = useMachine(zagSwitch.machine, { id: useId(), name: "newsletter", field: fieldApi })
  const api = zagSwitch.connect(service, normalizeProps)
  return (
    <div {...fieldApi.getRootProps()} data-testid="switch-field">
      <label {...api.getRootProps()}>
        <input {...api.getHiddenInputProps()} />
        <span {...api.getControlProps()}>
          <span {...api.getThumbProps()} />
        </span>
        <span {...api.getLabelProps()}>Subscribe</span>
      </label>
      <span {...fieldApi.getErrorTextProps()}>Turn on the newsletter.</span>
      <FieldStatus api={fieldApi} />
    </div>
  )
}

function SliderField() {
  const fieldApi = useField()
  const service = useMachine(slider.machine, {
    id: useId(),
    name: "volume",
    defaultValue: [40],
    field: fieldApi,
  })
  const api = slider.connect(service, normalizeProps)
  return (
    <Field api={fieldApi} label="Volume" testId="slider-field" error="">
      <SliderControl api={api} />
    </Field>
  )
}

function SliderControl(props: { api: slider.Api }) {
  const { api } = props
  return (
    <div {...api.getRootProps()}>
      <div {...api.getControlProps()}>
        <div {...api.getTrackProps()}>
          <div {...api.getRangeProps()} />
        </div>
        {api.value.map((_, index) => (
          <div key={index} {...api.getThumbProps({ index })}>
            <input {...api.getHiddenInputProps({ index })} />
          </div>
        ))}
      </div>
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Multiple values
 * -----------------------------------------------------------------------------*/

const frameworks = select.collection({
  items: ["React", "Solid", "Svelte", "Vue"].map((label) => ({ label, value: label.toLowerCase() })),
})

function MultiSelectField() {
  const fieldApi = useField({ required: true })
  const service = useMachine(select.machine, {
    id: useId(),
    name: "frameworks",
    multiple: true,
    collection: frameworks,
    field: fieldApi,
  })
  const api = select.connect(service, normalizeProps)
  return (
    <Field api={fieldApi} label="Frameworks" testId="multi-select-field" error="Pick at least one framework.">
      <div {...api.getControlProps()}>
        <button {...api.getTriggerProps()}>{api.valueAsString || "Select frameworks"}</button>
      </div>
      <select {...api.getHiddenSelectProps()}>
        {frameworks.items.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
      <Portal>
        <div {...api.getPositionerProps()}>
          <div {...api.getContentProps()}>
            <ul {...api.getListProps()}>
              {frameworks.items.map((item) => (
                <li key={item.value} {...api.getItemProps({ item })}>
                  {item.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Portal>
    </Field>
  )
}

const countries = combobox.collection({
  items: ["Canada", "Ghana", "Japan", "Nigeria"].map((label) => ({ label, value: label.toLowerCase() })),
})

function MultiComboboxField() {
  const fieldApi = useField({ required: true })
  const service = useMachine(combobox.machine, {
    id: useId(),
    name: "countries",
    multiple: true,
    collection: countries,
    field: fieldApi,
  })
  const api = combobox.connect(service, normalizeProps)
  return (
    <Field api={fieldApi} label="Countries" testId="multi-combobox-field" error="Pick at least one country.">
      <div {...api.getControlProps()}>
        <input {...api.getInputProps()} />
        <input {...api.getHiddenInputProps()} />
        {api.value.map((value) => (
          <input key={value} {...api.getHiddenInputProps({ value })} />
        ))}
        <button {...api.getTriggerProps()}>▼</button>
      </div>
      <Portal>
        <div {...api.getPositionerProps()}>
          <div {...api.getContentProps()}>
            <ul {...api.getListProps()}>
              {countries.items.map((item) => (
                <li key={item.value} {...api.getItemProps({ item })}>
                  {item.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Portal>
    </Field>
  )
}

function TagsField() {
  const fieldApi = useField({ required: true })
  const service = useMachine(tagsInput.machine, { id: useId(), name: "tags", field: fieldApi })
  const api = tagsInput.connect(service, normalizeProps)
  return (
    <Field api={fieldApi} label="Tags" testId="tags-field" error="Add at least one tag.">
      <div {...api.getControlProps()}>
        {api.value.map((value, index) => (
          <span key={index} {...api.getItemProps({ index, value })}>
            <div {...api.getItemPreviewProps({ index, value })}>
              <span {...api.getItemTextProps({ index, value })}>{value}</span>
            </div>
            <input {...api.getItemInputProps({ index, value })} />
          </span>
        ))}
        <input {...api.getInputProps()} />
      </div>
      <input {...api.getHiddenInputProps()} />
      {api.value.map((value, index) => (
        <input key={index} {...api.getHiddenInputProps({ value })} />
      ))}
    </Field>
  )
}

function RangeSliderField() {
  const fieldApi = useField()
  const service = useMachine(slider.machine, {
    id: useId(),
    name: "price",
    defaultValue: [20, 80],
    field: fieldApi,
  })
  const api = slider.connect(service, normalizeProps)
  return (
    <Field api={fieldApi} label="Price" testId="range-slider-field" error="">
      <SliderControl api={api} />
    </Field>
  )
}

function DateRangeField() {
  const fieldApi = useField({ required: true })
  const service = useMachine(datePicker.machine, {
    id: useId(),
    name: "stay",
    selectionMode: "range",
    field: fieldApi,
  })
  const api = datePicker.connect(service, normalizeProps)
  return (
    <Field api={fieldApi} label="Stay" testId="date-range-field" error="Pick your dates.">
      <div {...api.getControlProps()}>
        <input {...api.getInputProps({ index: 0 })} />
        <input {...api.getInputProps({ index: 1 })} />
        <button {...api.getTriggerProps()}>🗓</button>
      </div>
      <Portal>
        <div {...api.getPositionerProps()}>
          <div {...api.getContentProps()}>
            <table {...api.getTableProps({ view: "day" })}>
              <tbody {...api.getTableBodyProps({ view: "day" })}>
                {api.weeks.map((week, i) => (
                  <tr key={i} {...api.getTableRowProps({ view: "day" })}>
                    {week.map((value, j) => (
                      <td key={j} {...api.getDayTableCellProps({ value })}>
                        <div {...api.getDayTableCellTriggerProps({ value })}>{value.day}</div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Portal>
    </Field>
  )
}

function DateInputRangeField() {
  const fieldApi = useField({ required: true })
  const service = useMachine(dateInput.machine, {
    id: useId(),
    name: "trip",
    selectionMode: "range",
    field: fieldApi,
  })
  const api = dateInput.connect(service, normalizeProps)
  return (
    <Field api={fieldApi} label="Trip" testId="date-input-range-field" error="Enter your trip dates.">
      <div {...api.getControlProps()}>
        {[0, 1].map((index) => (
          <div key={index} {...api.getSegmentGroupProps({ index })}>
            {api.getSegments({ index }).map((segment, i) => (
              <span key={i} {...api.getSegmentProps({ segment, index })}>
                {segment.text}
              </span>
            ))}
          </div>
        ))}
      </div>
      <input {...api.getHiddenInputProps({ index: 0 })} />
      <input {...api.getHiddenInputProps({ index: 1 })} />
    </Field>
  )
}

function FilesField() {
  const fieldApi = useField({ required: true })
  const service = useMachine(fileUpload.machine, {
    id: useId(),
    name: "files",
    multiple: true,
    maxFiles: 3,
    field: fieldApi,
  })
  const api = fileUpload.connect(service, normalizeProps)
  return (
    <Field api={fieldApi} label="Attachments" testId="files-field" error="Attach at least one file.">
      <div {...api.getRootProps()}>
        <input {...api.getHiddenInputProps()} />
        <div {...api.getDropzoneProps()}>
          Drop files or <button {...api.getTriggerProps()}>choose files</button>
        </div>
        <ul {...api.getItemGroupProps()}>
          {api.acceptedFiles.map((file) => (
            <li key={file.name} {...api.getItemProps({ file })}>
              <span {...api.getItemNameProps({ file })}>{file.name}</span>
              <button {...api.getItemRemoveTriggerProps({ file })}>Remove</button>
            </li>
          ))}
        </ul>
      </div>
    </Field>
  )
}

export default function Page() {
  const [submitted, setSubmitted] = useState<string>("")
  return (
    <main className="field-page">
      <h1>Field — Values and validity</h1>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          setSubmitted(JSON.stringify(serializeForm(event.currentTarget), null, 2))
        }}
      >
        <h2>Single value</h2>
        <NumberField />
        <PinField />
        <RatingField />
        <SwitchField />
        <SliderField />
        <h2>Multiple values</h2>
        <MultiSelectField />
        <MultiComboboxField />
        <TagsField />
        <RangeSliderField />
        <DateRangeField />
        <DateInputRangeField />
        <FilesField />
        <div className="actions">
          <button type="submit">Submit</button>
          <button type="reset">Reset</button>
        </div>
      </form>
      <pre data-testid="form-data">{submitted}</pre>
    </main>
  )
}

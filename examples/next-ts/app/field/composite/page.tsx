"use client"

import * as checkbox from "@zag-js/checkbox"
import * as combobox from "@zag-js/combobox"
import * as dateInput from "@zag-js/date-input"
import * as datePicker from "@zag-js/date-picker"
import * as field from "@zag-js/field"
import * as radio from "@zag-js/radio-group"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import * as select from "@zag-js/select"
import { useId } from "react"
import "@styles/field.css"
import "@styles/select.css"
import "@styles/checkbox.css"
import "@styles/radio-group.css"
import "@styles/date-picker.css"
import "@styles/combobox.css"
import "@styles/date-input.css"

const frameworks = select.collection({
  items: ["React", "Solid", "Svelte", "Vue"].map((label) => ({ label, value: label.toLowerCase() })),
})

function useField(props: Partial<field.Props> = {}) {
  const service = useMachine(field.machine, { id: useId(), ...props })
  return field.connect(service, normalizeProps)
}

function FieldStatus(props: { api: field.Api }) {
  const { api } = props
  const flags = ["touched", "dirty", "filled", "invalid"] as const
  return <output data-testid="status">{flags.filter((flag) => api[flag]).join(" ") || "pristine"}</output>
}

function SelectField() {
  const fieldApi = useField({ required: true })
  const service = useMachine(select.machine, {
    id: useId(),
    collection: frameworks,
    name: "framework",
    field: fieldApi,
  })
  const api = select.connect(service, normalizeProps)

  return (
    <div {...fieldApi.getRootProps()} data-testid="select-field">
      <label {...fieldApi.getLabelProps()}>Framework</label>
      <div {...api.getControlProps()}>
        <button {...api.getTriggerProps()}>{api.valueAsString || "Select a framework"}</button>
      </div>
      <select {...api.getHiddenSelectProps()}>
        <option value="" />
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
      <span {...fieldApi.getErrorTextProps()}>Pick a framework.</span>
      <FieldStatus api={fieldApi} />
    </div>
  )
}

function CheckboxField() {
  const fieldApi = useField({ required: true })
  const service = useMachine(checkbox.machine, {
    id: useId(),
    name: "terms",
    field: fieldApi,
  })
  const api = checkbox.connect(service, normalizeProps)

  return (
    <div {...fieldApi.getRootProps()} data-testid="checkbox-field">
      <label {...api.getRootProps()}>
        <div {...api.getControlProps()} />
        <span {...api.getLabelProps()}>I accept the terms</span>
        <input {...api.getHiddenInputProps()} />
      </label>
      <span {...fieldApi.getErrorTextProps()}>Accept the terms to continue.</span>
      <FieldStatus api={fieldApi} />
    </div>
  )
}

function RadioField() {
  const fieldApi = useField({ required: true })
  const service = useMachine(radio.machine, {
    id: useId(),
    name: "plan",
    field: fieldApi,
  })
  const api = radio.connect(service, normalizeProps)

  return (
    <div {...fieldApi.getRootProps()} data-testid="radio-field">
      <div {...api.getRootProps()}>
        <span {...fieldApi.getLabelProps()}>Plan</span>
        {["free", "pro"].map((value) => (
          <label key={value} {...api.getItemProps({ value })}>
            <div {...api.getItemControlProps({ value })} />
            <span {...api.getItemTextProps({ value })}>{value}</span>
            <input {...api.getItemHiddenInputProps({ value })} />
          </label>
        ))}
      </div>
      <span {...fieldApi.getErrorTextProps()}>Choose a plan.</span>
      <FieldStatus api={fieldApi} />
    </div>
  )
}

function CheckboxGroupField() {
  const fieldApi = useField({
    validate: ({ formValues }) => (formValues.toppings ? null : "Pick at least one topping."),
  })

  return (
    <div {...fieldApi.getRootProps()} data-testid="checkbox-group-field">
      <span {...fieldApi.getLabelProps()}>Toppings</span>
      {["cheese", "olives"].map((value) => (
        <Topping key={value} value={value} field={fieldApi} />
      ))}
      <span {...fieldApi.getErrorTextProps()}>{fieldApi.errors[0]}</span>
      <FieldStatus api={fieldApi} />
    </div>
  )
}

function Topping(props: { value: string; field: field.FieldContext }) {
  const service = useMachine(checkbox.machine, {
    id: useId(),
    name: "toppings",
    value: props.value,
    field: props.field,
  })
  const api = checkbox.connect(service, normalizeProps)
  return (
    <label {...api.getRootProps()}>
      <div {...api.getControlProps()} />
      <span {...api.getLabelProps()}>{props.value}</span>
      <input {...api.getHiddenInputProps()} />
    </label>
  )
}

function DateField() {
  const fieldApi = useField({ required: true })
  const service = useMachine(datePicker.machine, {
    id: useId(),
    name: "date",
    field: fieldApi,
  })
  const api = datePicker.connect(service, normalizeProps)

  return (
    <div {...fieldApi.getRootProps()} data-testid="date-field">
      <label {...fieldApi.getLabelProps()}>Start date</label>
      <div {...api.getControlProps()}>
        <input {...api.getInputProps()} />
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
      <span {...fieldApi.getErrorTextProps()}>Pick a start date.</span>
      <FieldStatus api={fieldApi} />
    </div>
  )
}

const countries = combobox.collection({
  items: ["Canada", "Ghana", "Japan", "Nigeria"].map((label) => ({ label, value: label.toLowerCase() })),
})

function ComboboxField() {
  const fieldApi = useField({ required: true })
  const service = useMachine(combobox.machine, {
    id: useId(),
    collection: countries,
    name: "country",
    field: fieldApi,
  })
  const api = combobox.connect(service, normalizeProps)

  return (
    <div {...fieldApi.getRootProps()} data-testid="combobox-field">
      <label {...fieldApi.getLabelProps()}>Country</label>
      <div {...api.getControlProps()}>
        <input {...api.getInputProps()} />
        <input {...api.getHiddenInputProps()} />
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
      <span {...fieldApi.getErrorTextProps()}>Pick a country.</span>
      <FieldStatus api={fieldApi} />
    </div>
  )
}

function DateInputField() {
  const fieldApi = useField({ required: true })
  const service = useMachine(dateInput.machine, {
    id: useId(),
    name: "birthday",
    field: fieldApi,
  })
  const api = dateInput.connect(service, normalizeProps)

  return (
    <div {...fieldApi.getRootProps()} data-testid="date-input-field">
      <span {...fieldApi.getLabelProps()}>Birthday</span>
      <div {...api.getControlProps()}>
        <div {...api.getSegmentGroupProps()}>
          {api.getSegments().map((segment, i) => (
            <span key={i} {...api.getSegmentProps({ segment })}>
              {segment.text}
            </span>
          ))}
        </div>
      </div>
      <input {...api.getHiddenInputProps()} />
      <span {...fieldApi.getErrorTextProps()}>Enter your birthday.</span>
      <FieldStatus api={fieldApi} />
    </div>
  )
}

export default function Page() {
  return (
    <main className="field-page">
      <h1>Field — Composite controls</h1>
      <form onSubmit={(event) => event.preventDefault()}>
        <SelectField />
        <CheckboxField />
        <RadioField />
        <CheckboxGroupField />
        <DateField />
        <ComboboxField />
        <DateInputField />
        <div className="actions">
          <button type="submit">Submit</button>
          <button type="reset">Reset</button>
        </div>
      </form>
    </main>
  )
}

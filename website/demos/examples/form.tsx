import * as field from "@zag-js/field"
import * as numberInput from "@zag-js/number-input"
import * as radio from "@zag-js/radio-group"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import * as select from "@zag-js/select"
import * as zagSwitch from "@zag-js/switch"
import { useForm as useTanstackForm } from "@tanstack/react-form"
import { useId, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { LuCheck, LuChevronDown, LuMinus, LuPlus } from "react-icons/lu"
import fieldStyles from "../../styles/machines/field.module.css"
import styles from "../../styles/machines/form.module.css"
import numberStyles from "../../styles/machines/number-input.module.css"
import radioStyles from "../../styles/machines/radio.module.css"
import selectStyles from "../../styles/machines/select.module.css"
import switchStyles from "../../styles/machines/switch.module.css"
import { Button, Log, Stack } from "./shared"

interface FormFieldProps {
  label: string
  required?: boolean
  error?: string | undefined
  children: (api: field.Api) => React.ReactNode
}

function FormField(props: FormFieldProps) {
  const service = useMachine(field.machine, {
    id: useId(),
    required: props.required,
    invalid: "error" in props ? !!props.error : undefined,
  })
  const api = field.connect(service, normalizeProps)
  return (
    <div className={fieldStyles.Root} {...api.getRootProps()}>
      <label className={fieldStyles.Label} {...api.getLabelProps()}>
        {props.label}
        <span
          className={fieldStyles.Required}
          {...api.getIndicatorProps({ type: "required" })}
        >
          *
        </span>
      </label>
      {props.children(api)}
      <span className={fieldStyles.ErrorText} {...api.getErrorTextProps()}>
        {props.error || api.errors[0]}
      </span>
    </div>
  )
}

interface ControlProps<T> {
  field: field.Api
  name: string
  value?: T
  onValueChange?: (value: T) => void
}

function TextInput(props: ControlProps<string>) {
  const { field, name, value, onValueChange } = props
  return (
    <input
      className={fieldStyles.Input}
      {...field.getInputProps()}
      name={name}
      value={value}
      onChange={onValueChange && ((e) => onValueChange(e.currentTarget.value))}
    />
  )
}

const times = select.collection({
  items: [
    { label: "6:00 PM", value: "18:00" },
    { label: "7:30 PM", value: "19:30" },
    { label: "9:00 PM", value: "21:00" },
  ],
})

function TimeSelect(props: ControlProps<string>) {
  const { value, onValueChange } = props
  const service = useMachine(select.machine, {
    id: useId(),
    collection: times,
    name: props.name,
    field: props.field,
    value: value === undefined ? undefined : value ? [value] : [],
    onValueChange: onValueChange && ((d) => onValueChange(d.value[0] ?? "")),
  })
  const api = select.connect(service, normalizeProps)
  return (
    <div className={selectStyles.Root} {...api.getRootProps()}>
      <div className={selectStyles.Control} {...api.getControlProps()}>
        <button className={selectStyles.Trigger} {...api.getTriggerProps()}>
          <span {...api.getValueTextProps()}>
            {api.valueAsString || "Pick a time"}
          </span>
          <span className={selectStyles.Indicator} {...api.getIndicatorProps()}>
            <LuChevronDown />
          </span>
        </button>
      </div>
      <select {...api.getHiddenSelectProps()}>
        {times.items.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
      <Portal>
        <div className={selectStyles.Positioner} {...api.getPositionerProps()}>
          <div className={selectStyles.Content} {...api.getContentProps()}>
            <div className={selectStyles.List} {...api.getListProps()}>
              {times.items.map((item) => (
                <div
                  key={item.value}
                  className={selectStyles.Item}
                  {...api.getItemProps({ item })}
                >
                  <span className={selectStyles.ItemText}>{item.label}</span>
                  <span
                    className={selectStyles.ItemIndicator}
                    {...api.getItemIndicatorProps({ item })}
                  >
                    <LuCheck />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Portal>
    </div>
  )
}

function GuestInput(props: ControlProps<number | null>) {
  const { value, onValueChange } = props
  const service = useMachine(numberInput.machine, {
    id: useId(),
    name: props.name,
    field: props.field,
    min: 1,
    max: 8,
    defaultValue: value === undefined ? 2 : undefined,
    value,
    onValueChange: onValueChange && ((d) => onValueChange(d.value)),
  })
  const api = numberInput.connect(service, normalizeProps)
  return (
    <div className={numberStyles.Root} {...api.getRootProps()}>
      <div className={numberStyles.Control}>
        <button
          className={numberStyles.DecrementTrigger}
          {...api.getDecrementTriggerProps()}
        >
          <LuMinus />
        </button>
        <input className={numberStyles.Input} {...api.getInputProps()} />
        <button
          className={numberStyles.IncrementTrigger}
          {...api.getIncrementTriggerProps()}
        >
          <LuPlus />
        </button>
        <input {...api.getHiddenInputProps()} />
      </div>
    </div>
  )
}

const seatingOptions = [
  { label: "Indoors", value: "indoors" },
  { label: "Patio", value: "patio" },
]

function SeatingRadio(props: ControlProps<string>) {
  const { value, onValueChange } = props
  const service = useMachine(radio.machine, {
    id: useId(),
    name: props.name,
    field: props.field,
    orientation: "horizontal",
    value: value === undefined ? undefined : value || null,
    onValueChange: onValueChange && ((d) => onValueChange(d.value ?? "")),
  })
  const api = radio.connect(service, normalizeProps)
  return (
    <div className={radioStyles.Root} {...api.getRootProps()}>
      <div className={radioStyles.ItemsGroup}>
        {seatingOptions.map((item) => (
          <label
            key={item.value}
            className={radioStyles.Item}
            {...api.getItemProps({ value: item.value })}
          >
            <span
              className={radioStyles.ItemText}
              {...api.getItemTextProps({ value: item.value })}
            >
              {item.label}
            </span>
            <input {...api.getItemHiddenInputProps({ value: item.value })} />
            <div
              className={radioStyles.ItemControl}
              {...api.getItemControlProps({ value: item.value })}
            />
          </label>
        ))}
      </div>
    </div>
  )
}

function ReminderSwitch(props: ControlProps<boolean>) {
  const { value, onValueChange } = props
  const service = useMachine(zagSwitch.machine, {
    id: useId(),
    name: props.name,
    field: props.field,
    checked: value,
    onCheckedChange: onValueChange && ((d) => onValueChange(d.checked)),
  })
  const api = zagSwitch.connect(service, normalizeProps)
  return (
    <label className={switchStyles.Root} {...api.getRootProps()}>
      <input {...api.getHiddenInputProps()} />
      <span className={switchStyles.Control} {...api.getControlProps()}>
        <span className={switchStyles.Thumb} {...api.getThumbProps()} />
      </span>
      <span className={switchStyles.Label} {...api.getLabelProps()}>
        Text me a reminder
      </span>
    </label>
  )
}

function Result(props: { value: unknown }) {
  return (
    <Log
      label="submitted"
      value={props.value ? JSON.stringify(props.value) : "—"}
    />
  )
}

export function FormNative() {
  const [result, setResult] = useState<unknown>(null)
  return (
    <form
      className={styles.Form}
      onSubmit={(event) => {
        event.preventDefault()
        setResult(Object.fromEntries(new FormData(event.currentTarget)))
      }}
    >
      <Stack>
        <FormField label="Name" required>
          {(api) => <TextInput field={api} name="name" />}
        </FormField>
        <FormField label="Time" required>
          {(api) => <TimeSelect field={api} name="time" />}
        </FormField>
        <FormField label="Guests">
          {(api) => <GuestInput field={api} name="guests" />}
        </FormField>
        <FormField label="Seating" required>
          {(api) => <SeatingRadio field={api} name="seating" />}
        </FormField>
        <FormField label="Reminder">
          {(api) => <ReminderSwitch field={api} name="reminder" />}
        </FormField>
        <Button type="submit">Book a table</Button>
        <Result value={result} />
      </Stack>
    </form>
  )
}

interface BookingValues {
  name: string
  time: string
  guests: number | null
  seating: string
  reminder: boolean
}

const defaultValues: BookingValues = {
  name: "",
  time: "",
  guests: 2,
  seating: "",
  reminder: false,
}

export function FormReactHookForm() {
  const [result, setResult] = useState<BookingValues | null>(null)
  const { control, handleSubmit } = useForm({ defaultValues })
  return (
    <form className={styles.Form} onSubmit={handleSubmit(setResult)} noValidate>
      <Stack>
        <Controller
          name="name"
          control={control}
          rules={{ required: "Enter your name" }}
          render={({ field, fieldState }) => (
            <FormField label="Name" required error={fieldState.error?.message}>
              {(api) => (
                <TextInput
                  field={api}
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                />
              )}
            </FormField>
          )}
        />
        <Controller
          name="time"
          control={control}
          rules={{ required: "Pick a time" }}
          render={({ field, fieldState }) => (
            <FormField label="Time" required error={fieldState.error?.message}>
              {(api) => (
                <TimeSelect
                  field={api}
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                />
              )}
            </FormField>
          )}
        />
        <Controller
          name="guests"
          control={control}
          render={({ field }) => (
            <FormField label="Guests">
              {(api) => (
                <GuestInput
                  field={api}
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                />
              )}
            </FormField>
          )}
        />
        <Controller
          name="seating"
          control={control}
          rules={{ required: "Pick a seat" }}
          render={({ field, fieldState }) => (
            <FormField
              label="Seating"
              required
              error={fieldState.error?.message}
            >
              {(api) => (
                <SeatingRadio
                  field={api}
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                />
              )}
            </FormField>
          )}
        />
        <Controller
          name="reminder"
          control={control}
          render={({ field }) => (
            <FormField label="Reminder">
              {(api) => (
                <ReminderSwitch
                  field={api}
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                />
              )}
            </FormField>
          )}
        />
        <Button type="submit">Book a table</Button>
        <Result value={result} />
      </Stack>
    </form>
  )
}

const required = (message: string) => (props: { value: unknown }) =>
  props.value ? undefined : message

export function FormTanstackForm() {
  const [result, setResult] = useState<BookingValues | null>(null)
  const form = useTanstackForm({
    defaultValues,
    onSubmit: ({ value }) => setResult(value),
  })
  return (
    <form
      className={styles.Form}
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        form.handleSubmit()
      }}
    >
      <Stack>
        <form.Field
          name="name"
          validators={{ onChange: required("Enter your name") }}
        >
          {(f) => (
            <FormField label="Name" required error={f.state.meta.errors[0]}>
              {(api) => (
                <TextInput
                  field={api}
                  name={f.name}
                  value={f.state.value}
                  onValueChange={f.handleChange}
                />
              )}
            </FormField>
          )}
        </form.Field>
        <form.Field
          name="time"
          validators={{ onChange: required("Pick a time") }}
        >
          {(f) => (
            <FormField label="Time" required error={f.state.meta.errors[0]}>
              {(api) => (
                <TimeSelect
                  field={api}
                  name={f.name}
                  value={f.state.value}
                  onValueChange={f.handleChange}
                />
              )}
            </FormField>
          )}
        </form.Field>
        <form.Field name="guests">
          {(f) => (
            <FormField label="Guests">
              {(api) => (
                <GuestInput
                  field={api}
                  name={f.name}
                  value={f.state.value}
                  onValueChange={f.handleChange}
                />
              )}
            </FormField>
          )}
        </form.Field>
        <form.Field
          name="seating"
          validators={{ onChange: required("Pick a seat") }}
        >
          {(f) => (
            <FormField label="Seating" required error={f.state.meta.errors[0]}>
              {(api) => (
                <SeatingRadio
                  field={api}
                  name={f.name}
                  value={f.state.value}
                  onValueChange={f.handleChange}
                />
              )}
            </FormField>
          )}
        </form.Field>
        <form.Field name="reminder">
          {(f) => (
            <FormField label="Reminder">
              {(api) => (
                <ReminderSwitch
                  field={api}
                  name={f.name}
                  value={f.state.value}
                  onValueChange={f.handleChange}
                />
              )}
            </FormField>
          )}
        </form.Field>
        <Button type="submit">Book a table</Button>
        <Result value={result} />
      </Stack>
    </form>
  )
}

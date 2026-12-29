import * as field from "@zag-js/field"
import { mergeProps, normalizeProps, Portal, useMachine } from "@zag-js/react"
import * as select from "@zag-js/select"
import { useId, useState } from "react"
import { z } from "zod"
import { LuChevronDown } from "react-icons/lu"
import styles from "../../styles/machines/field.module.css"
import selectStyles from "../../styles/machines/select.module.css"
import { Button, Ghost, Log, Row, Stack, show } from "./shared"

function useField(props: Partial<field.Props> = {}) {
  const service = useMachine(field.machine, { id: useId(), ...props })
  return field.connect(service, normalizeProps)
}

function Label(props: { api: field.Api; children: React.ReactNode }) {
  const { api } = props
  return (
    <label className={styles.Label} {...api.getLabelProps()}>
      {props.children}
      <span
        className={styles.Required}
        {...api.getIndicatorProps({ type: "required" })}
      >
        *
      </span>
    </label>
  )
}

function Input(props: { api: field.Api } & React.ComponentProps<"input">) {
  const { api, ...rest } = props
  return (
    <input
      {...mergeProps(api.getInputProps(), { className: styles.Input }, rest)}
    />
  )
}

function ErrorText(props: { api: field.Api; children?: React.ReactNode }) {
  const { api } = props
  return (
    <span className={styles.ErrorText} {...api.getErrorTextProps()}>
      {props.children ?? api.errors[0]}
    </span>
  )
}

function Form(props: { children: React.ReactNode }) {
  const [count, setCount] = useState(0)
  return (
    <form
      style={{ width: "100%", display: "flex", justifyContent: "center" }}
      onSubmit={(event) => {
        event.preventDefault()
        setCount((n) => n + 1)
      }}
    >
      <Stack>
        {props.children}
        <Button type="submit">Submit</Button>
        <Log label="submitted" value={`${count} times`} />
      </Stack>
    </form>
  )
}

function EmailField(props: { api: field.Api; helper?: string }) {
  const { api } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <Label api={api}>Email</Label>
      <Input
        api={api}
        type="email"
        name="email"
        placeholder="you@company.com"
      />
      {props.helper && (
        <span className={styles.HelperText} {...api.getHelperTextProps()}>
          {props.helper}
        </span>
      )}
      <ErrorText api={api} />
    </div>
  )
}

export function FieldRequired() {
  const api = useField({ required: true })
  return (
    <Form>
      <EmailField api={api} />
    </Form>
  )
}

export function FieldDisabledReadOnly() {
  const disabled = useField({ disabled: true })
  const readOnly = useField({ readOnly: true })
  return (
    <Stack>
      <EmailField api={disabled} />
      <div className={styles.Root} {...readOnly.getRootProps()}>
        <Label api={readOnly}>Account id</Label>
        <Input api={readOnly} defaultValue="acct_29f81c" />
      </div>
    </Stack>
  )
}

export function FieldValidationMode() {
  const api = useField({ required: true, validationMode: "onBlur" })
  return (
    <Stack>
      <EmailField api={api} helper="Type a few letters, then tab away" />
    </Stack>
  )
}

export function FieldCustomValidation() {
  const api = useField({
    validate({ value, validity }) {
      if (value === "taken@example.com") return "This email is already taken"
      if (validity.typeMismatch) return "Enter a valid email"
    },
  })
  return (
    <Form>
      <EmailField api={api} helper="Try taken@example.com" />
    </Form>
  )
}

const takenNames = ["admin", "root", "zag"]

function checkUsername(value: string) {
  return new Promise<boolean>((resolve) => {
    setTimeout(() => resolve(!takenNames.includes(value.toLowerCase())), 600)
  })
}

export function FieldAsyncValidation() {
  const api = useField({
    validationMode: "onChange",
    async validate({ value }) {
      const available = await checkUsername(value)
      return available ? null : "Username is taken"
    },
  })
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <Label api={api}>Username</Label>
      <Input api={api} placeholder="Try admin" />
      <span
        className={styles.Indicator}
        {...api.getIndicatorProps({ type: "validating" })}
      >
        Checking…
      </span>
      <ErrorText api={api} />
    </div>
  )
}

export function FieldCrossField() {
  const password = useField({ required: true })
  const confirm = useField({
    required: true,
    validate: ({ value, formValues }) =>
      value !== formValues.password ? "Passwords don't match" : null,
  })
  return (
    <Form>
      <div className={styles.Root} {...password.getRootProps()}>
        <Label api={password}>Password</Label>
        <Input api={password} type="password" name="password" />
      </div>
      <div className={styles.Root} {...confirm.getRootProps()}>
        <Label api={confirm}>Confirm password</Label>
        <Input api={confirm} type="password" name="confirm" />
        <ErrorText api={confirm} />
      </div>
    </Form>
  )
}

const passwordSchema = z
  .string()
  .min(8, "At least 8 characters")
  .regex(/[0-9]/, "One number")

export function FieldSchema() {
  const api = useField({
    validationMode: "onChange",
    validate: ({ value }) =>
      passwordSchema
        .safeParse(value)
        .error?.issues.map((issue) => issue.message),
  })
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <Label api={api}>Password</Label>
      <Input api={api} type="password" />
      <div className={styles.ErrorText} {...api.getErrorTextProps()}>
        {api.errors.map((error) => (
          <div key={error}>{error}</div>
        ))}
      </div>
    </div>
  )
}

const registeredEmails = ["jane@company.com"]

export function FieldServerErrors() {
  const [serverErrors, setServerErrors] = useState<string[]>([])
  const api = useField({ errors: serverErrors })
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const email = new FormData(event.currentTarget).get("email")
        setServerErrors(
          registeredEmails.includes(String(email))
            ? ["Email already registered"]
            : [],
        )
      }}
    >
      <Stack>
        <EmailField api={api} helper="Try jane@company.com" />
        <Button type="submit">Sign up</Button>
      </Stack>
    </form>
  )
}

export function FieldErrorMatch() {
  const api = useField({ validationMode: "onBlur" })
  return (
    <Form>
      <div className={styles.Root} {...api.getRootProps()}>
        <Label api={api}>Website</Label>
        <Input api={api} type="url" required placeholder="https://" />
        <span
          className={styles.ErrorText}
          {...api.getErrorTextProps({ match: "valueMissing" })}
        >
          A URL is required
        </span>
        <span
          className={styles.ErrorText}
          {...api.getErrorTextProps({ match: "typeMismatch" })}
        >
          Enter a full URL, including https://
        </span>
      </div>
    </Form>
  )
}

export function FieldHelperTexts() {
  const api = useField({
    required: true,
    validationMode: "onChange",
    validate: ({ value }) =>
      value === "admin" ? "This username is taken" : null,
  })
  return (
    <Form>
      <div className={styles.Root} {...api.getRootProps()}>
        <Label api={api}>Username</Label>
        <Input api={api} minLength={3} placeholder="admin is taken" />
        <span className={styles.HelperText} {...api.getHelperTextProps()}>
          Use at least 3 characters
        </span>
        <span
          className={styles.HelperText}
          {...api.getHelperTextProps({ value: "privacy" })}
        >
          Shown on your profile
        </span>
        {api.valid && (
          <span
            className={styles.SuccessText}
            {...api.getHelperTextProps({ value: "success" })}
          >
            Username is available
          </span>
        )}
        <ErrorText api={api} />
      </div>
    </Form>
  )
}

export function FieldIndicators() {
  const api = useField({
    required: true,
    validationMode: "onChange",
    validate({ value }) {
      return new Promise((resolve) => {
        setTimeout(() => resolve(value.length < 3 ? "Too short" : null), 400)
      })
    },
  })
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <Label api={api}>Display name</Label>
      <Input api={api} placeholder="At least 3 characters" />
      <Row>
        <span
          className={styles.Indicator}
          {...api.getIndicatorProps({ type: "validating" })}
        >
          Checking…
        </span>
        <span
          className={styles.Indicator}
          {...api.getIndicatorProps({ type: "valid" })}
        >
          Looks good
        </span>
        <span
          className={styles.Indicator}
          {...api.getIndicatorProps({ type: "invalid" })}
        >
          ! {api.errors[0]}
        </span>
      </Row>
    </div>
  )
}

export function FieldSelect() {
  const country = useField({ required: true })
  const bio = useField()
  return (
    <Form>
      <div className={styles.Root} {...country.getRootProps()}>
        <Label api={country}>Country</Label>
        <select
          className={styles.Select}
          {...country.getSelectProps()}
          name="country"
          required
        >
          <option value="">Select a country</option>
          <option value="ng">Nigeria</option>
          <option value="us">United States</option>
        </select>
        <ErrorText api={country} />
      </div>
      <div className={styles.Root} {...bio.getRootProps()}>
        <Label api={bio}>Bio</Label>
        <textarea
          className={styles.Textarea}
          {...bio.getTextareaProps()}
          name="bio"
          rows={3}
        />
      </div>
    </Form>
  )
}

export function FieldMultiControl() {
  const api = useField({ target: "amount", required: true })
  return (
    <Form>
      <div className={styles.Root} {...api.getRootProps()}>
        <Label api={api}>Amount</Label>
        <div className={styles.Group}>
          <select
            className={styles.Select}
            {...api.getSelectProps({ item: "currency" })}
            name="currency"
          >
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
          </select>
          <input
            className={styles.Input}
            {...api.getInputProps({ item: "amount" })}
            name="amount"
            inputMode="decimal"
            placeholder="0.00"
          />
        </div>
        <ErrorText api={api} />
        <Log label="dirty" value={String(api.dirty)} />
      </div>
    </Form>
  )
}

export function FieldControlledState() {
  const [serverError, setServerError] = useState<string | null>(null)
  const api = useField({ invalid: !!serverError, touched: !!serverError })
  return (
    <Stack>
      <div className={styles.Root} {...api.getRootProps()}>
        <Label api={api}>Email</Label>
        <Input api={api} type="email" defaultValue="jane@company.com" />
        <ErrorText api={api}>{serverError ?? api.errors[0]}</ErrorText>
      </div>
      <Row>
        <Ghost onClick={() => setServerError("Email already registered")}>
          Simulate server error
        </Ghost>
        <Ghost onClick={() => setServerError(null)}>Clear</Ghost>
      </Row>
    </Stack>
  )
}

const countries = select.collection({
  items: [
    { label: "Nigeria", value: "NG" },
    { label: "Japan", value: "JP" },
    { label: "Kenya", value: "KE" },
  ],
})

export function FieldWithSelect() {
  const fieldApi = useField({ required: true })
  const selectService = useMachine(select.machine, {
    id: useId(),
    collection: countries,
    name: "country",
    field: fieldApi,
  })
  const selectApi = select.connect(selectService, normalizeProps)
  return (
    <Form>
      <div className={styles.Root} {...fieldApi.getRootProps()}>
        <Label api={fieldApi}>Country</Label>
        <div className={selectStyles.Root} {...selectApi.getRootProps()}>
          <div
            className={selectStyles.Control}
            {...selectApi.getControlProps()}
          >
            <button
              className={selectStyles.Trigger}
              {...selectApi.getTriggerProps()}
            >
              <span {...selectApi.getValueTextProps()}>
                {selectApi.valueAsString || "Select a country"}
              </span>
              <span
                className={selectStyles.Indicator}
                {...selectApi.getIndicatorProps()}
              >
                <LuChevronDown />
              </span>
            </button>
          </div>
          <select {...selectApi.getHiddenSelectProps()}>
            {countries.items.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <Portal>
            <div
              className={selectStyles.Positioner}
              {...selectApi.getPositionerProps()}
            >
              <div
                className={selectStyles.Content}
                {...selectApi.getContentProps()}
              >
                <div
                  className={selectStyles.List}
                  {...selectApi.getListProps()}
                >
                  {countries.items.map((item) => (
                    <div
                      key={item.value}
                      className={selectStyles.Item}
                      {...selectApi.getItemProps({ item })}
                    >
                      {item.label}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Portal>
        </div>
        <ErrorText api={fieldApi} />
      </div>
    </Form>
  )
}

export function FieldValidateFromCode() {
  const api = useField({ required: true })
  return (
    <Stack>
      <EmailField api={api} />
      <Row>
        <Ghost onClick={() => api.validate()}>validate()</Ghost>
        <Ghost onClick={() => api.clearErrors()}>clearErrors()</Ghost>
        <Ghost onClick={() => api.reset()}>reset()</Ghost>
      </Row>
      <Log
        label="state"
        value={`dirty ${api.dirty} · touched ${api.touched} · invalid ${api.invalid}`}
      />
    </Stack>
  )
}

export function FieldValidityChange() {
  const [errors, setErrors] = useState<string[]>([])
  const api = useField({
    required: true,
    validationMode: "onChange",
    onValidityChange: (details) => setErrors(details.errors),
  })
  return (
    <Stack>
      <EmailField api={api} />
      <Log label="errors" value={show(errors)} />
    </Stack>
  )
}

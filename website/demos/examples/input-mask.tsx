import {
  createNumberMask,
  createPatternMask,
  trackInputMask,
  type InputMaskValueDetails,
  type Mask,
} from "@zag-js/dom-query/mask"
import { useEffect, useId, useRef, useState } from "react"
import styles from "../../styles/machines/field.module.css"
import { Log, Logs, Stack, show } from "./shared"

const PHONE_PATTERN = "(999) 999-9999"
const phoneMask = createPatternMask(PHONE_PATTERN)

const CARD_PATTERNS = {
  amex: "9999 999999 99999",
  other: "9999 9999 9999 9999",
}
const cardMask = createPatternMask((raw) =>
  /^3[47]/.test(raw) ? CARD_PATTERNS.amex : CARD_PATTERNS.other,
)

const LOCALE = "de-DE"
const CURRENCY = "EUR"
const amountMask = createNumberMask({
  locale: LOCALE,
  formatOptions: { style: "currency", currency: CURRENCY },
})

function MaskedInput(props: {
  label: string
  mask: Mask
  inputMode: "tel" | "numeric" | "decimal"
  placeholder?: string
}) {
  const { label, mask, inputMode, placeholder } = props
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [details, setDetails] = useState<InputMaskValueDetails>()
  const [rejected, setRejected] = useState("")

  useEffect(() => {
    return trackInputMask(inputRef.current, {
      mask,
      onValueChange: setDetails,
      onReject: ({ text }) => setRejected(text),
    })
  }, [mask])

  return (
    <Stack>
      <div className={styles.Root}>
        <label className={styles.Label} htmlFor={id}>
          {label}
        </label>
        <input
          ref={inputRef}
          id={id}
          className={styles.Input}
          type="text"
          inputMode={inputMode}
          placeholder={placeholder}
          autoComplete="off"
        />
      </div>
      <Logs>
        <Log label="rawValue" value={show(details?.rawValue)} />
        <Log label="complete" value={show(details?.complete ?? false)} />
        <Log label="rejected" value={show(rejected)} />
      </Logs>
    </Stack>
  )
}

export function InputMaskPhone() {
  return (
    <Stack>
      <Logs>
        <Log label="pattern" value={PHONE_PATTERN} />
      </Logs>
      <MaskedInput
        label="Phone"
        mask={phoneMask}
        inputMode="tel"
        placeholder="(555) 555-5555"
      />
    </Stack>
  )
}

export function InputMaskCard() {
  return (
    <Stack>
      <Logs>
        <Log
          label="pattern"
          value={`${CARD_PATTERNS.other} · Amex ${CARD_PATTERNS.amex}`}
        />
      </Logs>
      <MaskedInput
        label="Card number"
        mask={cardMask}
        inputMode="numeric"
        placeholder="1234 5678 9012 3456"
      />
    </Stack>
  )
}

export function InputMaskCurrency() {
  return (
    <Stack>
      <Logs>
        <Log label="locale" value={LOCALE} />
        <Log label="currency" value={CURRENCY} />
      </Logs>
      <MaskedInput label="Amount" mask={amountMask} inputMode="decimal" />
    </Stack>
  )
}

export const inputMaskExamples = {
  InputMaskPhone,
  InputMaskCard,
  InputMaskCurrency,
}

import { createNumberMask, trackInputMask } from "@zag-js/dom-query/mask"
import { createSignal, onSettled } from "solid-js"

const mask = createNumberMask({ locale: "de-DE", formatOptions: { style: "currency", currency: "EUR" } })

export default function Page() {
  const [rawValue, setRawValue] = createSignal("")
  let inputRef: HTMLInputElement | undefined

  onSettled(() => {
    if (!inputRef) return
    const cleanup = trackInputMask(inputRef, {
      mask,
      onValueChange: (details) => setRawValue(details.rawValue),
    })
    return () => cleanup?.()
  })

  return (
    <main>
      <label>
        Amount
        <input ref={inputRef} type="text" inputmode="decimal" />
      </label>
      <output aria-label="Raw value">{rawValue()}</output>
      <button type="button">Next</button>
    </main>
  )
}

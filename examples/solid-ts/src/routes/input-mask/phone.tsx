import { createPatternMask, trackInputMask } from "@zag-js/dom-query/mask"
import { createSignal, onSettled } from "solid-js"

const mask = createPatternMask("(999) 999-9999")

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
        Phone
        <input ref={inputRef} type="tel" />
      </label>
      <output aria-label="Raw value">{rawValue()}</output>
      <button type="button">Next</button>
    </main>
  )
}

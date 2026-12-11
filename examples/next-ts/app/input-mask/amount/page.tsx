"use client"

import { createNumberMask, trackInputMask } from "@zag-js/dom-query/mask"
import { useEffect, useRef, useState } from "react"

const amountMask = createNumberMask({ locale: "de-DE", formatOptions: { style: "currency", currency: "EUR" } })

export default function Page() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [rawValue, setRawValue] = useState("")

  useEffect(() => {
    return trackInputMask(inputRef.current, {
      mask: amountMask,
      onValueChange: (details) => setRawValue(details.rawValue),
    })
  }, [])

  return (
    <main>
      <label>
        Amount
        <input ref={inputRef} type="text" inputMode="decimal" />
      </label>
      <output aria-label="Raw value">{rawValue}</output>
      <button type="button">Next</button>
    </main>
  )
}

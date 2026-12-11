"use client"

import { createPatternMask, trackInputMask } from "@zag-js/dom-query/mask"
import { useEffect, useRef, useState } from "react"

const phoneMask = createPatternMask("(999) 999-9999")

export default function Page() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [rawValue, setRawValue] = useState("")

  useEffect(() => {
    return trackInputMask(inputRef.current, {
      mask: phoneMask,
      onValueChange: (details) => setRawValue(details.rawValue),
    })
  }, [])

  return (
    <main>
      <label>
        Phone
        <input ref={inputRef} type="tel" />
      </label>
      <output aria-label="Raw value">{rawValue}</output>
      <button type="button">Next</button>
    </main>
  )
}

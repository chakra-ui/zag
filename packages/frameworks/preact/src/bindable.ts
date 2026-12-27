import type { Bindable, BindableParams } from "@zag-js/core"
import { isEqual, isFunction } from "@zag-js/utils"
import { flushSync } from "preact/compat"
import { useLayoutEffect, useRef, useState } from "preact/hooks"

const identity = (v: VoidFunction) => v()

export function useBindable<T>(props: () => BindableParams<T>): Bindable<T> {
  const initial = props().value ?? props().defaultValue

  const eq = props().isEqual ?? isEqual

  const [initialValue] = useState(initial)
  const [value, setValue] = useState(initialValue)

  const controlled = props().value !== undefined

  const valueRef = useRef(value)
  valueRef.current = controlled ? props().value : value

  const setFn = (value: T | ((prev: T) => T)) => {
    const prev = valueRef.current as T
    const next = isFunction(value) ? value(prev) : value

    if (props().debug) {
      console.log(`[bindable > ${props().debug}] setValue`, { next, prev })
    }

    if (!controlled) {
      // Reads before the next render (e.g. several events in one task) see the new value
      valueRef.current = next
      setValue(next)
    }
    if (!eq(next, prev)) {
      props().onChange?.(next, prev)
    }
  }

  function get(): T {
    return valueRef.current as T
  }

  return {
    initial: initialValue,
    ref: valueRef,
    get,
    set(value: T | ((prev: T) => T)) {
      const exec = props().sync ? flushSync : identity
      exec(() => setFn(value))
    },
    invoke(nextValue: T, prevValue: T) {
      props().onChange?.(nextValue, prevValue)
    },
    hash(value: T) {
      return props().hash?.(value) ?? String(value)
    },
  }
}

useBindable.cleanup = (fn: VoidFunction) => {
  useLayoutEffect(() => fn, [])
}

useBindable.ref = <T>(defaultValue: T) => {
  const value = useRef(defaultValue)
  return {
    get: () => value.current,
    set: (next: T) => {
      value.current = next
    },
  }
}

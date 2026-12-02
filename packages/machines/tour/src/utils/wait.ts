import { getDocument, getWindow } from "@zag-js/dom-query"
import { createSharedMutationObserver } from "@zag-js/dom-query/observe"

const subtreeObserver = /* @__PURE__ */ createSharedMutationObserver({ childList: true, subtree: true })

export interface WaitForOptions {
  timeout: number
  rootNode?: Document | ShadowRoot | undefined
}

export type WaitForPromiseReturn<T> = [Promise<T>, () => void]

export function waitForPromise<T>(
  promise: Promise<T>,
  controller: AbortController,
  timeout: number,
): WaitForPromiseReturn<T> {
  const { signal } = controller

  const wrappedPromise = new Promise<T>((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      reject(new Error(`Timeout of ${timeout}ms exceeded`))
    }, timeout)

    signal.addEventListener("abort", () => {
      clearTimeout(timeoutId)
      reject(new DOMException("Promise aborted", "AbortError"))
    })

    promise
      .then((result) => {
        if (!signal.aborted) {
          clearTimeout(timeoutId)
          resolve(result)
        }
      })
      .catch((error) => {
        if (!signal.aborted) {
          clearTimeout(timeoutId)
          reject(error)
        }
      })
  })

  const abort = () => controller.abort()

  return [wrappedPromise, abort]
}

export function waitForElement(
  target: () => HTMLElement | null,
  options: WaitForOptions,
): WaitForPromiseReturn<HTMLElement> {
  const { timeout, rootNode } = options

  const win = getWindow(rootNode)
  const doc = getDocument(rootNode)
  const controller = new win.AbortController()

  let stopObserving: VoidFunction | undefined

  const result = waitForPromise(
    new Promise<HTMLElement>((resolve) => {
      const el = target()

      if (el) {
        resolve(el)
        return
      }

      stopObserving = subtreeObserver.observe(doc.body, () => {
        const el = target()

        if (el && el.isConnected) {
          stopObserving?.()
          resolve(el)
        }
      })
    }),
    controller,
    timeout,
  )

  // also on abort or timeout
  const stop = () => stopObserving?.()
  result[0].then(stop, stop)

  return result
}

type EditableElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

export function waitForElementValue(
  target: () => EditableElement | null,
  value: string,
  options: WaitForOptions,
): WaitForPromiseReturn<void> {
  const { timeout, rootNode } = options

  const win = getWindow(rootNode)
  const controller = new win.AbortController()

  return waitForPromise(
    new Promise<void>((resolve) => {
      const el = target()
      if (!el) return

      const checkValue = () => {
        if (el.value === value) {
          resolve()
          el.removeEventListener("input", checkValue)
        }
      }

      checkValue()

      el.addEventListener("input", checkValue, { signal: controller.signal })
    }),
    controller,
    timeout,
  )
}

export type { WaitForOptions as WaitOptions }

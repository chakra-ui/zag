"use client"

import { Component, Suspense, type ReactNode } from "react"
import { ImSpinner3 } from "react-icons/im"
import { css } from "styled-system/css"

const message = css({ fontSize: "13px", color: "ink.muted" })
const spinner = css({
  boxSize: "4",
  animation: "spin 0.75s linear infinite",
})

interface DemoBoundaryProps {
  id: string
  children: ReactNode
  /** Shown while the demo downloads */
  fallback?: ReactNode
}

/** One broken demo shows an error in its place, not a broken page */
export class DemoBoundary extends Component<
  DemoBoundaryProps,
  { error: Error | null }
> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  render() {
    const { id, children, fallback } = this.props
    if (this.state.error) {
      return (
        <span className={message} data-demo-error>
          “{id}” failed to render: {this.state.error.message}
        </span>
      )
    }
    return (
      <Suspense
        fallback={
          fallback ?? (
            <ImSpinner3 className={spinner} role="img" aria-label="Loading" />
          )
        }
      >
        {children}
      </Suspense>
    )
  }
}

export function MissingDemo(props: { id: string }) {
  return <span className={message}>Missing demo “{props.id}”</span>
}

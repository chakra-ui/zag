import { normalizeProps, useMachine } from "@zag-js/react"
import * as tour from "@zag-js/tour"
import { useId } from "react"
import {
  MusicPlayer,
  onboardingSteps,
  spotlight,
  useTargets,
} from "./examples/tour"

interface TourProps extends Omit<tour.Props, "id" | "steps"> {}

export function Tour(props: TourProps) {
  const { ref, target } = useTargets()

  const service = useMachine(tour.machine, {
    id: useId(),
    steps: onboardingSteps(target),
    ...spotlight,
    ...props,
  })

  const api = tour.connect(service, normalizeProps)

  return <MusicPlayer api={api} appRef={ref} />
}

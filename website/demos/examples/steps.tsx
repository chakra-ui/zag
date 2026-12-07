import { createSessionStorage } from "@zag-js/dom-query/storage"
import { normalizeProps, useMachine, type PropTypes } from "@zag-js/react"
import * as steps from "@zag-js/steps"
import { useEffect, useId, useState } from "react"
import { LuCheck, LuLoaderCircle } from "react-icons/lu"
import styles from "../../styles/machines/steps.module.css"
import { Ghost, Log, Row, Stack, show } from "./shared"

/* -----------------------------------------------------------------------------
 * Checkout stepper
 * -----------------------------------------------------------------------------*/

const checkout: steps.StepItem[] = [
  { value: "shipping", title: "Shipping", description: "Where it goes" },
  { value: "payment", title: "Payment", description: "How you pay" },
  { value: "review", title: "Review", description: "Check and order" },
]

const summaries: Record<string, [string, string]> = {
  shipping: ["Ada Lovelace", "12 Analytical Way, London"],
  payment: ["Visa ending 4242", "Billed to the shipping address"],
  review: ["2 items · $48.00", "Arrives Thursday"],
  "gift-note": ["Gift note", "Add a message to the packing slip"],
}

function useSteps(props: Partial<steps.Props> = {}) {
  const service = useMachine(steps.machine, {
    id: useId(),
    items: checkout,
    ...props,
  })
  return steps.connect(service, normalizeProps)
}

function StepList(props: { api: steps.Api; description?: boolean }) {
  const { api } = props
  return (
    <div className={styles.List} {...api.getListProps()}>
      {api.items.map((item, index) => {
        const state = api.getItemState({ value: item.value })
        return (
          <div
            key={item.value}
            className={styles.Item}
            {...api.getItemProps({ value: item.value })}
          >
            <button
              className={styles.Trigger}
              {...api.getTriggerProps({ value: item.value })}
            >
              <span
                className={styles.Indicator}
                {...api.getIndicatorProps({ value: item.value })}
              >
                {state.completed ? <LuCheck /> : index + 1}
              </span>
              <span className={styles.Label}>
                {item.title}
                {props.description && (
                  <span className={styles.Description}>{item.description}</span>
                )}
              </span>
            </button>
            <div
              className={styles.Separator}
              {...api.getSeparatorProps({ value: item.value })}
            />
          </div>
        )
      })}
    </div>
  )
}

function Actions(props: { api: steps.Api; skip?: boolean; finish?: string }) {
  const { api } = props
  const last = api.isLastStep
  return (
    <div className={styles.Actions}>
      <button className={styles.PrevTrigger} {...api.getPreviousTriggerProps()}>
        Back
      </button>
      {props.skip && (
        <button className={styles.SkipTrigger} {...api.getSkipTriggerProps()}>
          Skip
        </button>
      )}
      <button className={styles.NextTrigger} {...api.getNextTriggerProps()}>
        {last ? (props.finish ?? "Place order") : "Continue"}
      </button>
    </div>
  )
}

interface ViewProps {
  api: steps.Api
  description?: boolean
  skip?: boolean
  content?: (item: steps.StepItem) => React.ReactNode
  done?: React.ReactNode
}

function Stepper(props: ViewProps) {
  const { api } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <StepList api={api} description={props.description} />
      <div className={styles.Panels}>
        {api.items.map((item) => {
          const [title, detail] = summaries[item.value] ?? [item.title, ""]
          return (
            <div
              key={item.value}
              className={styles.Content}
              {...api.getContentProps({ value: item.value })}
            >
              {props.content?.(item) ?? (
                <>
                  <strong>{title}</strong>
                  {detail}
                </>
              )}
            </div>
          )
        })}
        <div className={styles.Content} {...api.getCompletedContentProps()}>
          {props.done ?? (
            <>
              <strong>Order placed</strong>
              The receipt is on its way to your inbox.
            </>
          )}
        </div>
        {!api.complete && <Actions api={api} skip={props.skip} />}
      </div>
    </div>
  )
}

export function StepsProgress() {
  const api = useSteps()
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <Stack>
        <span className={styles.Counter}>
          {api.complete
            ? "All steps done"
            : `Step ${api.index + 1} of ${api.count}: ${api.item?.title}`}
        </span>
        <div className={styles.Progress} {...api.getProgressProps()} />
      </Stack>
      <div className={styles.Panels}>
        {api.items.map((item) => (
          <div
            key={item.value}
            className={styles.Content}
            {...api.getContentProps({ value: item.value })}
          >
            <strong>{summaries[item.value][0]}</strong>
            {summaries[item.value][1]}
          </div>
        ))}
        <div className={styles.Content} {...api.getCompletedContentProps()}>
          <strong>Order placed</strong>
        </div>
        <Actions api={api} />
      </div>
    </div>
  )
}

export function StepsInitialStep() {
  const api = useSteps({ defaultValue: "payment" })
  return <Stepper api={api} />
}

export function StepsControlled() {
  const [value, setValue] = useState<string | undefined>("shipping")
  const api = useSteps({
    value,
    onValueChange: (details) => setValue(details.value ?? undefined),
  })
  return (
    <Stack>
      <Stepper api={api} />
      <Log label="value" value={show(value)} />
    </Stack>
  )
}

export function StepsCompletion() {
  const [done, setDone] = useState<string[] | null>(null)
  const api = useSteps({
    onComplete: (details) => setDone(details.completedValues),
  })
  return (
    <Stack>
      <Stepper
        api={api}
        done={
          <>
            <strong>Order placed</strong>
            <Ghost onClick={() => api.resetStep()}>Start a new order</Ghost>
          </>
        }
      />
      <Log label="onComplete" value={show(done)} />
    </Stack>
  )
}

interface Task extends steps.StepItem {
  action: string
}

const tasks: Task[] = [
  {
    value: "product",
    title: "Add a product",
    description: "Something to sell",
    action: "Add product",
  },
  {
    value: "shipping",
    title: "Set up shipping",
    description: "Where you deliver",
    action: "Add a zone",
  },
  {
    value: "payments",
    title: "Connect payments",
    description: "How you get paid",
    action: "Connect",
  },
  {
    value: "domain",
    title: "Add a domain",
    description: "Your store's address",
    action: "Add domain",
  },
]

export function StepsCompletedFromData() {
  // Your store's data, as a server would return it
  const [store, setStore] = useState<Record<string, boolean>>({
    payments: true,
  })

  const service = useMachine(steps.machine, {
    id: useId(),
    orientation: "vertical",
    items: tasks.map((task) => ({ ...task, completed: !!store[task.value] })),
  })
  const api = steps.connect<PropTypes, Task>(service, normalizeProps)

  const done = tasks.filter((task) => store[task.value]).length

  return (
    <Stack>
      <span className={styles.Counter}>
        {done} of {tasks.length} done
      </span>
      <div className={styles.Root} {...api.getRootProps()}>
        <StepList api={api} description />
        <div className={styles.Panels}>
          {api.items.map((task) => (
            <div
              key={task.value}
              className={styles.Content}
              {...api.getContentProps({ value: task.value })}
            >
              <strong>{task.title}</strong>
              {store[task.value] ? (
                "Done. Pick any other task."
              ) : (
                <Ghost
                  onClick={() =>
                    setStore((prev) => ({ ...prev, [task.value]: true }))
                  }
                >
                  {task.action}
                </Ghost>
              )}
            </div>
          ))}
        </div>
      </div>
      <Ghost onClick={() => setStore({})}>Reset store</Ghost>
    </Stack>
  )
}

export function StepsLinear() {
  const api = useSteps({ linear: true })
  return <Stepper api={api} />
}

export function StepsValidation() {
  const [email, setEmail] = useState("")
  const [blocked, setBlocked] = useState(false)
  const invalid = !/^\S+@\S+\.\S+$/.test(email)
  const api = useSteps({
    items: [
      { value: "account", title: "Account", invalid },
      { value: "review", title: "Review" },
    ],
    onNavigationBlocked: (details) => setBlocked(details.reason === "invalid"),
  })
  return (
    <Stepper
      api={api}
      content={(item) =>
        item.value === "account" ? (
          <label className={styles.Field}>
            Email
            <input
              type="email"
              value={email}
              aria-invalid={blocked && invalid}
              onChange={(event) => setEmail(event.currentTarget.value)}
            />
            {blocked && invalid && (
              <span className={styles.Error}>Enter an email to continue</span>
            )}
          </label>
        ) : (
          <>
            <strong>Confirm your account</strong>
            We'll send a sign-in link to {email}.
          </>
        )
      }
      done={<strong>Check your inbox</strong>}
    />
  )
}

// Mock server: answers after a short delay, with an error or null when free
const taken = ["admin", "ada", "zag"]

async function checkUsername(username: string): Promise<string | null> {
  await new Promise((resolve) => setTimeout(resolve, 900))
  if (username.trim().length < 3) return "Use at least 3 characters"
  if (taken.includes(username.trim().toLowerCase()))
    return `"${username}" is taken`
  return null
}

export function StepsAsyncValidation() {
  const [username, setUsername] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)

  const api = useSteps({
    items: [
      { value: "account", title: "Account", invalid: !!error },
      { value: "review", title: "Review" },
    ],
  })

  async function onContinue() {
    if (api.value === "account") {
      setChecking(true)
      const message = await checkUsername(username)
      setChecking(false)
      if (message) return setError(message)
    }
    api.goToNextStep()
  }

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <StepList api={api} />

      <div className={styles.Panels}>
        <div
          className={styles.Content}
          {...api.getContentProps({ value: "account" })}
        >
          <label className={styles.Field}>
            Username
            <input
              value={username}
              placeholder="Try ada or admin"
              aria-invalid={!!error}
              disabled={checking}
              onChange={(event) => {
                setUsername(event.currentTarget.value)
                setError(null)
              }}
            />
            {error && <span className={styles.Error}>{error}</span>}
          </label>
        </div>

        <div
          className={styles.Content}
          {...api.getContentProps({ value: "review" })}
        >
          <strong>@{username}</strong>
          The username is yours. Create the account to claim it.
        </div>

        <div className={styles.Content} {...api.getCompletedContentProps()}>
          <strong>Welcome, @{username}</strong>
          <Ghost
            onClick={() => {
              setUsername("")
              api.resetStep()
            }}
          >
            Start over
          </Ghost>
        </div>

        {!api.complete && (
          <div className={styles.Actions}>
            <button
              className={styles.PrevTrigger}
              {...api.getPreviousTriggerProps()}
            >
              Back
            </button>
            <button
              className={styles.NextTrigger}
              disabled={checking}
              aria-busy={checking}
              onClick={onContinue}
            >
              {checking && (
                <LuLoaderCircle className={styles.Spinner} aria-hidden />
              )}
              {checking
                ? "Checking"
                : api.isLastStep
                  ? "Create account"
                  : "Continue"}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export function StepsBlocked() {
  const [blocked, setBlocked] = useState<steps.NavigationBlockedDetails>()
  const api = useSteps({ linear: true, onNavigationBlocked: setBlocked })
  return (
    <Stack>
      <Stepper api={api} />
      <Log
        label="blocked"
        value={
          blocked ? `${blocked.reason} by ${show(blocked.blockedBy)}` : "—"
        }
      />
    </Stack>
  )
}

export function StepsSkip() {
  const api = useSteps({
    items: [
      { value: "shipping", title: "Shipping" },
      { value: "gift-note", title: "Gift note", optional: true },
      { value: "review", title: "Review" },
    ],
  })
  return <Stepper api={api} skip />
}

export function StepsConditional() {
  const [gift, setGift] = useState(false)
  const api = useSteps({
    items: [
      { value: "shipping", title: "Shipping" },
      { value: "gift-note", title: "Gift note", disabled: !gift },
      { value: "review", title: "Review" },
    ],
  })
  return (
    <Stepper
      api={api}
      content={(item) =>
        item.value === "shipping" ? (
          <>
            <strong>Ada Lovelace</strong>
            <label className={styles.Choice}>
              <input
                type="checkbox"
                checked={gift}
                onChange={(event) => setGift(event.currentTarget.checked)}
              />
              <span>This order is a gift</span>
            </label>
          </>
        ) : undefined
      }
    />
  )
}

export function StepsLocked() {
  const api = useSteps({
    items: [
      { value: "shipping", title: "Shipping" },
      { value: "payment", title: "Payment", locked: true },
      { value: "review", title: "Review" },
    ],
  })
  return <Stepper api={api} />
}

export function StepsVertical() {
  const api = useSteps({ orientation: "vertical" })
  return <Stepper api={api} description />
}

export function StepsProgrammatic() {
  const api = useSteps()
  return (
    <Stack>
      <Stepper api={api} />
      <Row>
        <Ghost onClick={() => api.setValue("review")}>Jump to review</Ghost>
        <Ghost onClick={() => api.resetStep()}>Start over</Ghost>
      </Row>
    </Stack>
  )
}

/* -----------------------------------------------------------------------------
 * Questionnaire: one question per screen
 * -----------------------------------------------------------------------------*/

interface Choice {
  value: string
  label: string
  hint?: string
}

interface Question extends steps.StepItem {
  question: string
  choices: Choice[]
}

const questions: Question[] = [
  {
    value: "use",
    title: "Use",
    question: "What will you use the workspace for?",
    choices: [
      {
        value: "personal",
        label: "Personal projects",
        hint: "Notes, plans and side projects",
      },
      {
        value: "team",
        label: "Work with a team",
        hint: "Share docs and track tasks together",
      },
      {
        value: "school",
        label: "School",
        hint: "Classes, assignments and research",
      },
    ],
  },
  {
    value: "size",
    title: "Team size",
    question: "How many people will join?",
    choices: [
      { value: "small", label: "2 to 5" },
      { value: "medium", label: "6 to 20" },
      { value: "large", label: "More than 20" },
    ],
  },
  {
    value: "start",
    title: "Start",
    question: "How do you want to start?",
    optional: true,
    choices: [
      { value: "blank", label: "Empty workspace" },
      {
        value: "template",
        label: "From a template",
        hint: "Roadmap, wiki or meeting notes",
      },
      {
        value: "import",
        label: "Import",
        hint: "Bring pages from another app",
      },
    ],
  },
]

type Answers = Record<string, string>

function labelOf(question: Question, answers: Answers) {
  return question.choices.find((c) => c.value === answers[question.value])
    ?.label
}

function Questionnaire(props: {
  answers: Answers
  onAnswer: (question: string, value: string) => void
  onStepChange?: (details: steps.ValueChangeDetails) => void
  defaultValue?: string
}) {
  const { answers } = props
  const [blocked, setBlocked] = useState<string | null>(null)

  const service = useMachine(steps.machine, {
    id: useId(),
    defaultValue: props.defaultValue,
    linear: true,
    items: questions.map((q) => ({
      ...q,
      // Team size only applies to teams
      disabled: q.value === "size" && answers.use !== "team",
      invalid: !q.optional && !answers[q.value],
    })),
    onNavigationBlocked(details) {
      if (details.reason === "invalid") setBlocked(details.blockedBy)
    },
    onValueChange(details) {
      setBlocked(null)
      props.onStepChange?.(details)
    },
  })
  const api = steps.connect<PropTypes, Question>(service, normalizeProps)

  return (
    <div className={styles.Survey} {...api.getRootProps()}>
      <div className={styles.SurveyHeader}>
        <span className={styles.Counter}>
          {api.complete
            ? "Review your answers"
            : `Question ${api.index + 1} of ${api.count}`}
        </span>
        <div className={styles.Segments} {...api.getListProps()}>
          {api.items.map((item) => (
            <button
              key={item.value}
              className={styles.Segment}
              aria-label={item.title}
              {...api.getTriggerProps({ value: item.value })}
            />
          ))}
        </div>
      </div>

      {api.items.map((q) => (
        <fieldset
          key={q.value}
          className={styles.Question}
          {...api.getContentProps({ value: q.value })}
        >
          <legend>{q.question}</legend>
          {q.choices.map((choice) => (
            <label key={choice.value} className={styles.Choice}>
              <input
                type="radio"
                name={q.value}
                value={choice.value}
                checked={answers[q.value] === choice.value}
                onChange={() => {
                  setBlocked(null)
                  props.onAnswer(q.value, choice.value)
                }}
              />
              <span>
                {choice.label}
                {choice.hint && <small>{choice.hint}</small>}
              </span>
            </label>
          ))}
          {blocked === q.value && (
            <span className={styles.Error}>Pick an answer to continue</span>
          )}
        </fieldset>
      ))}

      <div className={styles.Summary} {...api.getCompletedContentProps()}>
        <h3>Your workspace</h3>
        <dl>
          {api.items.map((q) => (
            <div key={q.value}>
              <dt>{q.title}</dt>
              <dd>{labelOf(q, answers) ?? "Skipped"}</dd>
              <button type="button" onClick={() => api.setValue(q.value)}>
                Change
              </button>
            </div>
          ))}
        </dl>
      </div>

      <div className={styles.Actions}>
        <button
          className={styles.PrevTrigger}
          {...api.getPreviousTriggerProps()}
        >
          Back
        </button>
        <button className={styles.SkipTrigger} {...api.getSkipTriggerProps()}>
          Skip
        </button>
        {api.complete ? (
          <button type="button" className={styles.NextTrigger}>
            Create workspace
          </button>
        ) : (
          <button className={styles.NextTrigger} {...api.getNextTriggerProps()}>
            {api.isLastStep ? "Review" : "Continue"}
          </button>
        )}
      </div>
    </div>
  )
}

function useAnswers(initial: Answers = {}) {
  const [answers, setAnswers] = useState<Answers>(initial)
  const answer = (question: string, value: string) =>
    setAnswers((prev) => ({ ...prev, [question]: value }))
  return [answers, answer, setAnswers] as const
}

export function StepsQuestionnaire() {
  const [answers, answer] = useAnswers()
  return <Questionnaire answers={answers} onAnswer={answer} />
}

const draft = createSessionStorage<{ step: string | null; answers: Answers }>({
  key: "zag-steps-draft",
  defaultValue: { step: null, answers: {} },
})

export function StepsSaveProgress() {
  const [answers, answer, setAnswers] = useAnswers()
  const [saved, setSaved] = useState<{ step: string | null } | null>(null)

  // Read after mount so the server and client render the same first screen
  useEffect(() => {
    const value = draft.get()
    setAnswers(value.answers)
    setSaved(value)
  }, [setAnswers])

  useEffect(() => {
    if (!saved) return
    draft.set({ ...draft.get(), answers })
  }, [answers, saved])

  if (!saved) return null

  return (
    <Stack>
      <Questionnaire
        defaultValue={saved.step ?? undefined}
        answers={answers}
        onAnswer={answer}
        onStepChange={(details) =>
          draft.set({ ...draft.get(), step: details.value })
        }
      />
      <span className={styles.Counter}>
        Answer a question, then reload the page
      </span>
    </Stack>
  )
}

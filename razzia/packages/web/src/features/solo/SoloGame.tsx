import { useMutation, useQuery } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import clsx from "clsx"
import { Check, RotateCcw, Trophy, X } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import useSound from "use-sound"
import type { Question, Quizz } from "@razzia/common/types/game"
import {
  EVENTS,
  MEDIA_TYPES,
  NO_TIME_LIMIT,
  QUIZZ_MODES,
} from "@razzia/common/constants"
import { isEstimationOptions } from "@razzia/common/questions/options"
import { STATUS, type StatusDataMap } from "@razzia/common/types/game/status"
import Button from "@razzia/web/components/Button"
import GameBackground from "@razzia/web/components/GameBackground"
import GameWrapper from "@razzia/web/features/game/components/GameWrapper"
import {
  SocketContext,
  type SocketContextValue,
  type TypedSocket,
} from "@razzia/web/features/game/contexts/socket-context"
import { useAnswersMusic } from "@razzia/web/features/game/hooks/useAnswersMusic"
import { usePlayerStore } from "@razzia/web/features/game/stores/player"
import { useQuestionStore } from "@razzia/web/features/game/stores/question"
import {
  GAME_STATE_COMPONENTS_MANAGER,
  isKeyOf,
  SFX,
} from "@razzia/web/features/game/utils/constants"
import { createStatus } from "@razzia/web/features/game/utils/createStatus"
import {
  quizzQuery,
  saveSoloResult,
} from "@razzia/web/features/manager/queries"
import { accuracyOf, pointsFor } from "@razzia/web/features/solo/scoring"
import { getName } from "@razzia/web/lib/session"

interface Outcome {
  answerIds: number[] | null
  elapsedMs: number
  accuracy: number
  points: number
}

type Listener = (...args: unknown[]) => void

class SoloSocket {
  connected = true
  onEmit: ((event: string, payload: unknown) => void) | null = null
  private listeners = new Map<string, Set<Listener>>()

  on(event: string, callback: Listener) {
    const set = this.listeners.get(event) ?? new Set<Listener>()

    set.add(callback)
    this.listeners.set(event, set)

    return this
  }

  off(event: string, callback: Listener) {
    this.listeners.get(event)?.delete(callback)

    return this
  }

  emit(event: string, payload?: unknown) {
    this.onEmit?.(event, payload)

    return this
  }

  fire(event: string, ...args: unknown[]) {
    this.listeners.get(event)?.forEach((callback) => callback(...args))
  }
}

const clampEstimation = (question: Question, ids: number[]): number[] | null => {
  if (!isEstimationOptions(question.options)) {
    return ids
  }

  const value = ids.at(0)

  if (ids.length !== 1 || value === undefined || !Number.isFinite(value)) {
    return null
  }

  return [Math.min(question.options.max, Math.max(question.options.min, value))]
}

const SoloEnd = ({
  quizz,
  quizzId,
  outcomes,
  onAgain,
  onLeave,
}: {
  quizz: Quizz
  quizzId: string
  outcomes: Outcome[]
  onAgain: () => void
  onLeave: () => void
}) => {
  const { t } = useTranslation()
  const total = quizz.questions.length
  const score = outcomes.reduce((sum, o) => Math.max(0, sum + o.points), 0)
  const correct = outcomes.filter((o) => o.accuracy > 0).length
  const percent = total ? Math.round((correct / total) * 100) : 0
  const survey = quizz.gameMode === QUIZZ_MODES.SURVEY
  const [sfxWin] = useSound(SFX.PODIUM.FIRST, { volume: 0.2 })
  const saved = useRef(false)

  const { mutate: save } = useMutation({
    mutationFn: saveSoloResult,
  })

  useEffect(() => {
    sfxWin()

    if (saved.current) {
      return
    }

    saved.current = true
    save({
      quizzId,
      answers: outcomes.map((o) => ({
        answerIds: o.answerIds,
        elapsedMs: o.elapsedMs,
      })),
    })
  }, [sfxWin, save, quizzId, outcomes])

  return (
    <main className="relative z-10 mx-auto flex min-h-dvh w-full max-w-3xl flex-col items-center gap-6 px-4 py-10">
      <GameBackground />
      <div className="relative z-10 flex w-full flex-col items-center gap-5">
        <span className="anim-show grid size-20 place-items-center rounded-full bg-primary text-on-primary">
          <Trophy className="size-10" />
        </span>
        <h1 className="anim-show text-center text-3xl font-bold text-on-page md:text-5xl">
          {t("manager:solo.finished")}
        </h1>
        <p className="text-center text-lg font-semibold text-on-page">
          {quizz.subject}
        </p>
        {!survey && (
          <div className="grid w-full grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-primary p-4 text-on-primary">
              <p className="text-3xl font-bold drop-shadow-md">{score}</p>
              <p className="text-sm font-semibold">{t("manager:solo.score")}</p>
            </div>
            <div className="rounded-xl bg-primary p-4 text-on-primary">
              <p className="text-3xl font-bold drop-shadow-md">
                {correct} / {total}
              </p>
              <p className="text-sm font-semibold">
                {t("manager:solo.correct")}
              </p>
            </div>
            <div className="rounded-xl bg-primary p-4 text-on-primary">
              <p className="text-3xl font-bold drop-shadow-md">{percent}%</p>
              <p className="text-sm font-semibold">
                {t("manager:solo.accuracy")}
              </p>
            </div>
          </div>
        )}
        <ul className="flex w-full flex-col gap-2">
          {quizz.questions.map((q, i) => {
            const o = outcomes[i]
            const ok = (o?.accuracy ?? 0) > 0

            return (
              <li
                key={i}
                className="flex items-center gap-3 rounded-xl bg-card p-3 text-on-card"
              >
                {!survey && (
                  <span
                    className={clsx(
                      "grid size-8 shrink-0 place-items-center rounded-full text-white",
                      ok ? "bg-green-600" : "bg-red-600",
                    )}
                  >
                    {ok ? <Check className="size-5" /> : <X className="size-5" />}
                  </span>
                )}
                <span className="min-w-0 flex-1 wrap-anywhere">{q.question}</span>
                {!survey && (
                  <span className="shrink-0 font-bold">{o?.points ?? 0}</span>
                )}
              </li>
            )
          })}
        </ul>
        <div className="flex flex-wrap justify-center gap-3">
          <Button size="lg" onClick={onAgain}>
            <RotateCcw className="size-5" />
            {t("manager:solo.again")}
          </Button>
          <Button size="lg" className="bg-chip text-on-card" onClick={onLeave}>
            {t("manager:solo.back")}
          </Button>
        </div>
      </div>
    </main>
  )
}

const SoloRun = ({
  quizz,
  quizzId,
  onAgain,
}: {
  quizz: Quizz
  quizzId: string
  onAgain: () => void
}) => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const socket = useMemo(() => new SoloSocket(), [])
  const context = useMemo<SocketContextValue>(
    () => ({
      socket: socket as unknown as TypedSocket,
      isConnected: true,
      clientId: "solo",
      connect: () => undefined,
      disconnect: () => undefined,
      reconnect: () => undefined,
    }),
    [socket],
  )
  const { status, updatePlayer, resetPlayer } = usePlayerStore()
  const { setQuestionStates } = useQuestionStore()
  const [finished, setFinished] = useState<Outcome[] | null>(null)
  const [nextLabel, setNextLabel] = useState<string | null>(null)
  const advance = useRef<(() => void) | null>(null)
  const labels = useRef({ next: "", results: "" })

  labels.current = { next: t("common:next"), results: t("manager:solo.seeResults") }

  useAnswersMusic(status)

  const leave = () => {
    resetPlayer()
    setQuestionStates(null)
    navigate({ to: "/manager/config", search: { tab: "solo" } })
  }

  useEffect(() => {
    let dead = false
    const timers = new Set<ReturnType<typeof setTimeout>>()
    const survey = quizz.gameMode === QUIZZ_MODES.SURVEY
    const total = quizz.questions.length
    let answerHandler: ((ids: number[]) => void) | null = null

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = setTimeout(() => {
          timers.delete(id)
          resolve()
        }, ms)

        timers.add(id)
      })

    const show = <K extends keyof StatusDataMap>(
      name: K,
      data: StatusDataMap[K],
    ) => {
      if (!dead) {
        updatePlayer({ status: createStatus<StatusDataMap, K>(name, data) })
      }
    }

    socket.onEmit = (event, payload) => {
      if (event === EVENTS.PLAYER.SELECTED_ANSWER) {
        const keys = (payload as { data?: { answerKeys?: number[] } })?.data
          ?.answerKeys

        if (Array.isArray(keys)) {
          answerHandler?.(keys)
        }
      }
    }

    const run = async () => {
      setQuestionStates(null)
      setFinished(null)
      updatePlayer({
        gameId: "solo",
        gameMode: quizz.gameMode,
        hideScores: false,
        joinTicket: null,
        player: { username: getName() || "Solo", points: 0 },
        status: null,
      })

      show(STATUS.SHOW_START, { time: 3, subject: quizz.subject })
      await wait(3000)
      socket.fire(EVENTS.GAME.START_COOLDOWN)

      await wait(1000)
      socket.fire(EVENTS.GAME.COOLDOWN, 2)
      await wait(1000)
      socket.fire(EVENTS.GAME.COOLDOWN, 1)
      await wait(1000)

      const outcomes: Outcome[] = []
      let points = 0

      for (let index = 0; index < total; index += 1) {
        const question = quizz.questions[index]

        setQuestionStates({ current: index + 1, total })
        show(STATUS.SHOW_PREPARED, {
          totalAnswers: question.answers.length,
          questionNumber: index + 1,
          questionType: question.type,
        })
        await wait(2000)

        show(STATUS.SHOW_QUESTION, {
          question: question.question,
          media:
            question.media?.type === MEDIA_TYPES.IMAGE
              ? question.media
              : undefined,
          cooldown: question.cooldown,
        })
        await wait(question.cooldown * 1000)

        const startedAt = Date.now()

        show(STATUS.SELECT_ANSWER, {
          question: question.question,
          answers: question.answers,
          media: question.media,
          time: question.time,
          totalPlayer: 1,
          questionType: question.type,
          options: question.options,
          answersOnly: false,
        })

        const given = await new Promise<number[] | null>((resolve) => {
          let done = false

          const end = (value: number[] | null) => {
            if (done) {
              return
            }

            done = true
            answerHandler = null
            resolve(value)
          }

          answerHandler = (ids) => {
            const clean = clampEstimation(question, ids)

            if (!clean || done) {
              return
            }

            show(STATUS.WAIT, {
              text: survey ? "game:answerNoted" : "game:waitingForAnswers",
            })
            socket.fire(EVENTS.GAME.PLAYER_ANSWER, 1)
            end(clean)
          }

          if (question.time !== NO_TIME_LIMIT) {
            let count = question.time - 1

            const tick = () => {
              if (done) {
                return
              }

              if (count <= 0) {
                end(null)

                return
              }

              socket.fire(EVENTS.GAME.COOLDOWN, count)
              count -= 1
              timers.add(setTimeout(tick, 1000))
            }

            timers.add(setTimeout(tick, 1000))
          }
        })

        const elapsedMs = Date.now() - startedAt
        const accuracy = given && !survey ? accuracyOf(question, given) : 0
        const earned = survey
          ? 0
          : pointsFor(question, accuracy, elapsedMs, given !== null)

        points = Math.max(0, points + earned)
        outcomes.push({ answerIds: given, elapsedMs, accuracy, points: earned })

        if (!survey) {
          show(STATUS.SHOW_RESULT, {
            correct: accuracy > 0,
            message: accuracy > 0 ? "game:correct" : "game:wrong",
            points: earned,
            myPoints: points,
          })
          await wait(3000)
        }

        const responses: Record<number, number> = {}

        given?.forEach((id) => {
          responses[id] = (responses[id] ?? 0) + 1
        })

        show(STATUS.SHOW_RESPONSES, {
          question: question.question,
          answers: question.answers,
          media: question.media,
          type: question.type,
          options: question.options,
          note: question.note,
          solutions: survey ? undefined : question.solutions,
          responses,
        })

        await new Promise<void>((resolve) => {
          advance.current = resolve
          setNextLabel(
            index + 1 >= total ? labels.current.results : labels.current.next,
          )
        })
        advance.current = null
        setNextLabel(null)
      }

      if (dead) {
        return
      }

      updatePlayer({ status: null })
      setQuestionStates(null)
      setFinished(outcomes)
    }

    void run()

    return () => {
      dead = true
      socket.onEmit = null
      timers.forEach(clearTimeout)
      timers.clear()
      advance.current = null
    }
  }, [quizz, socket, updatePlayer, setQuestionStates])

  useEffect(
    () => () => {
      resetPlayer()
      setQuestionStates(null)
    },
    [resetPlayer, setQuestionStates],
  )

  if (finished) {
    return (
      <SoloEnd
        quizz={quizz}
        quizzId={quizzId}
        outcomes={finished}
        onAgain={onAgain}
        onLeave={leave}
      />
    )
  }

  const Current =
    status && isKeyOf(GAME_STATE_COMPONENTS_MANAGER, status.name)
      ? GAME_STATE_COMPONENTS_MANAGER[status.name]
      : null

  return (
    <SocketContext.Provider value={context}>
      <GameWrapper
        statusName={status?.name}
        solo={{
          onQuit: leave,
          onNext: nextLabel ? () => advance.current?.() : undefined,
          nextLabel: nextLabel ?? undefined,
        }}
      >
        {Current && <Current data={status?.data as never} />}
      </GameWrapper>
    </SocketContext.Provider>
  )
}

const SoloGame = ({ quizzId }: { quizzId: string }) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { data, isPending, isError } = useQuery(quizzQuery(quizzId))
  const [run, setRun] = useState(0)

  if (isPending || isError || !data) {
    return (
      <main className="relative z-10 grid min-h-dvh place-items-center p-6 text-center">
        <GameBackground />
        <div className="relative z-10 flex flex-col items-center gap-4">
          <p className="text-xl font-bold text-on-page">
            {isPending ? t("manager:solo.loading") : t("manager:solo.failed")}
          </p>
          {!isPending && (
            <Button
              onClick={() =>
                navigate({ to: "/manager/config", search: { tab: "solo" } })
              }
              size="lg"
            >
              {t("manager:solo.back")}
            </Button>
          )}
        </div>
      </main>
    )
  }

  return (
    <SoloRun
      key={run}
      quizz={data}
      quizzId={quizzId}
      onAgain={() => setRun((n) => n + 1)}
    />
  )
}

export default SoloGame

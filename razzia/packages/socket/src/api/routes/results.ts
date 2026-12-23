import { zValidator } from "@hono/zod-validator"
import { StatusCodes } from "http-status-codes"
import { nanoid } from "nanoid"
import { z } from "zod"
import { MAX_POINTS, NO_TIME_LIMIT } from "@razzia/common/constants"
import { isEstimationOptions } from "@razzia/common/questions/options"
import { apiFactory } from "@razzia/socket/api/factory"
import { limitBody, requireManager } from "@razzia/socket/api/middleware"
import { i18nHook } from "@razzia/socket/api/validation"
import {
  deleteResult,
  getQuizzById,
  getResultById,
  getResultsMeta,
  saveResult,
} from "@razzia/socket/services/config"
import { QUESTION_SCORING } from "@razzia/socket/services/scoring"

const soloValidator = z.object({
  quizzId: z.string().min(1).max(200),
  answers: z
    .array(
      z.object({
        answerIds: z.array(z.number()).max(8).nullable(),
        elapsedMs: z.number().min(0).max(24 * 3_600_000),
      }),
    )
    .max(200),
})

const routes = apiFactory
  .createApp()
  .use(requireManager)
  .post(
    "/solo",
    limitBody(64 * 1024),
    zValidator("json", soloValidator, i18nHook),
    (c) => {
      const claims = c.get("claims")
      const { quizzId, answers } = c.req.valid("json")
      const quizz = getQuizzById(quizzId, claims.sub)
      const username = claims.name?.trim() || "Solo"
      let total = 0

      const questions = quizz.questions.map((question, index) => {
        const given = answers[index]
        const answerIds = given?.answerIds ?? null
        const multiplier = answerIds
          ? QUESTION_SCORING[question.type](question, answerIds)
          : 0
        const correct = multiplier > 0
        const maxPoints = question.maxPoints ?? MAX_POINTS

        const base = (() => {
          if (
            isEstimationOptions(question.options) ||
            question.time === NO_TIME_LIMIT
          ) {
            return maxPoints
          }

          return Math.max(
            0,
            maxPoints -
              (maxPoints / question.time) * ((given?.elapsedMs ?? 0) / 1000),
          )
        })()

        const points = correct
          ? Math.round(base * multiplier)
          : -(answerIds ? (question.penalty ?? 0) : 0)

        total = Math.max(0, total + points)

        return {
          ...question,
          solutions: quizz.gameMode === "survey" ? undefined : question.solutions,
          playerAnswers: [
            {
              playerName: username,
              answerIds,
              ...(quizz.gameMode !== "survey" && { correct, points }),
            },
          ],
        }
      })

      const id = `${Date.now()}-${nanoid(8)}`

      saveResult(
        {
          id,
          gameMode: quizz.gameMode,
          subject: quizz.subject,
          date: new Date().toISOString(),
          solo: true,
          players: [{ username, points: total, rank: 1 }],
          questions,
        },
        claims.sub,
      )

      return c.json({ id, points: total }, StatusCodes.CREATED)
    },
  )
  .get("/", (c) => c.json({ results: getResultsMeta(c.get("claims").sub) }))
  .get("/:id", (c) => c.json(getResultById(c.req.param("id"), c.get("claims").sub)))
  .delete("/:id", (c) => {
    deleteResult(c.req.param("id"), c.get("claims").sub)

    return c.body(null, StatusCodes.NO_CONTENT)
  })

export const results = routes

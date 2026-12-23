import { zValidator } from "@hono/zod-validator"
import { StatusCodes } from "http-status-codes"
import { quizzValidator } from "@razzia/common/validators/quizz"
import { apiFactory } from "@razzia/socket/api/factory"
import {
  limitBody,
  QUIZZ_BODY_LIMIT,
  requireManager,
} from "@razzia/socket/api/middleware"
import { i18nHook } from "@razzia/socket/api/validation"
import {
  countQuizz,
  deleteQuizz,
  getQuizzById,
  getQuizzMeta,
  saveQuizz,
  updateQuizz,
} from "@razzia/socket/services/config"

const MAX_QUIZZ_PER_USER = 30

const routes = apiFactory
  .createApp()
  .use(requireManager)
  .use(limitBody(QUIZZ_BODY_LIMIT, "errors:quizz.tooLarge"))
  .get("/", (c) => c.json({ quizz: getQuizzMeta(c.get("claims").sub) }))
  .get("/:id", (c) => {
    const { ownerId: _ownerId, official, ...quizz } = getQuizzById(
      c.req.param("id"),
      c.get("claims").sub,
    )

    return c.json({ ...quizz, official: official === true })
  })
  .post("/", zValidator("json", quizzValidator, i18nHook), (c) => {
    const owner = c.get("claims").sub

    if (countQuizz(owner) >= MAX_QUIZZ_PER_USER) {
      return c.json({ error: "errors:quizz.limit" }, StatusCodes.CONFLICT)
    }

    return c.json(saveQuizz(c.req.valid("json"), owner), StatusCodes.CREATED)
  })
  .patch("/:id", zValidator("json", quizzValidator, i18nHook), (c) =>
    c.json(
      updateQuizz(c.req.param("id"), c.req.valid("json"), c.get("claims").sub),
    ),
  )
  .delete("/:id", (c) => {
    deleteQuizz(c.req.param("id"), c.get("claims").sub)

    return c.body(null, StatusCodes.NO_CONTENT)
  })

export const quizz = routes

import fs from "fs"
import { nanoid } from "nanoid"
import { join, resolve } from "path"
import type {
  GameResult,
  GameResultMeta,
  QuizzMode,
  QuizzWithId,
} from "@razzia/common/types/game"
import { QUIZZ_MODES } from "@razzia/common/constants"
import {
  normalizeLegacyQuizz,
  quizzValidator,
} from "@razzia/common/validators/quizz"
import { officialDir } from "@razzia/socket/env"
import { invalidInput, notFound } from "@razzia/socket/services/errors"
import { normalizeFilename } from "@razzia/socket/utils/file"

const inContainerPath = process.env.CONFIG_PATH

export const getPath = (path = "") =>
  inContainerPath
    ? resolve(inContainerPath, path)
    : resolve(process.cwd(), "../../config", path)

const readJson = (filePath: string): Record<string, unknown> | null => {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8")) as Record<
      string,
      unknown
    >
  } catch {
    return null
  }
}

const listJsonFiles = (dirPath: string): string[] =>
  fs.readdirSync(dirPath).filter((file) => {
    if (!file.endsWith(".json")) {
      return false
    }

    try {
      return fs.lstatSync(join(dirPath, file)).isFile()
    } catch {
      return false
    }
  })

const resolveFileId = (dirPath: string, file: string): string => {
  const data = readJson(join(dirPath, file))

  return typeof data?.id === "string" ? data.id : file.replace(/\.json$/u, "")
}

const findFileById = (subDir: string, id: string): string | undefined => {
  const dirPath = getPath(subDir)

  if (!fs.existsSync(dirPath)) {
    return undefined
  }

  return listJsonFiles(dirPath).find(
    (file) => resolveFileId(dirPath, file) === id,
  )
}

const requireFileById = (subDir: string, id: string, key: string): string => {
  const file = findFileById(subDir, id)

  if (!file) {
    throw notFound(key)
  }

  return file
}

export const initConfig = () => {
  fs.mkdirSync(getPath("quizz"), { recursive: true })

  const source = officialDir

  if (source && fs.existsSync(source)) {
    listJsonFiles(source).forEach((file) => {
      fs.copyFileSync(join(source, file), getPath(`quizz/${file}`))
    })
  }
}

const subjectCollator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: "base",
})

export type StoredQuizz = QuizzWithId & { ownerId?: string; official?: boolean }

const canSee = (quizz: StoredQuizz, owner: string) =>
  quizz.official === true || quizz.ownerId === owner

export const getQuizzMeta = (owner: string) =>
  getQuizz()
    .filter((q) => canSee(q, owner))
    .map(({ id, subject, official, questions, cover }) => ({
      id,
      subject,
      cover,
      official: official === true,
      questions: Array.isArray(questions) ? questions.length : 0,
    }))
    .sort((a, b) => subjectCollator.compare(a.subject, b.subject))

export const getQuizzById = (id: string, owner: string): StoredQuizz => {
  const quizz = getQuizz().find((q) => q.id === id)

  if (!quizz || !canSee(quizz, owner)) {
    throw notFound("errors:quizz.notFound")
  }

  return quizz
}

export const getQuizz = (): StoredQuizz[] => {
  const isExists = fs.existsSync(getPath("quizz"))

  if (!isExists) {
    return []
  }

  try {
    const files = listJsonFiles(getPath("quizz"))

    const quizz: StoredQuizz[] = files.flatMap((file) => {
      const filePath = getPath(`quizz/${file}`)
      const data = readJson(filePath)

      if (!data) {
        console.warn(`Invalid quizz config "${file}": unreadable`)

        return []
      }

      const result = quizzValidator.safeParse(normalizeLegacyQuizz(data))

      if (!result.success) {
        console.warn(`Invalid quizz config "${file}":`, result.error.issues)

        return []
      }

      const ownerId = typeof data.ownerId === "string" ? data.ownerId : undefined
      const official = data.official === true

      if (typeof data.id === "string") {
        return [{ id: data.id, ownerId, official, ...result.data }]
      }

      const id = nanoid()

      fs.writeFileSync(
        filePath,
        JSON.stringify({ id, ownerId, official, ...result.data }, null, 2),
      )

      return [{ id, ownerId, official, ...result.data }]
    })

    return quizz
  } catch (error) {
    console.error("Failed to read quizz config:", error)

    return []
  }
}

const requireOwnQuizz = (id: string, owner: string): string => {
  const existing = getQuizz().find((q) => q.id === id)

  if (!existing || existing.ownerId !== owner || existing.official) {
    throw notFound("errors:quizz.notFound")
  }

  return requireFileById("quizz", id, "errors:quizz.notFound")
}

export const updateQuizz = (
  id: string,
  data: unknown,
  owner: string,
): { id: string } => {
  const result = quizzValidator.safeParse(data)

  if (!result.success) {
    throw invalidInput(result.error.issues[0].message)
  }

  const file = requireOwnQuizz(id, owner)

  fs.writeFileSync(
    join(getPath("quizz"), file),
    JSON.stringify({ id, ownerId: owner, ...result.data }, null, 2),
  )

  return { id }
}

export const deleteQuizz = (id: string, owner: string): void => {
  const file = requireOwnQuizz(id, owner)

  fs.unlinkSync(join(getPath("quizz"), file))
}

export const countQuizz = (owner: string): number =>
  getQuizz().filter((q) => q.ownerId === owner).length

export const deleteOwnerData = (owner: string): void => {
  getQuizz()
    .filter((q) => q.ownerId === owner)
    .forEach((q) => deleteQuizz(q.id, owner))

  const resultsPath = getPath("results")

  if (fs.existsSync(resultsPath)) {
    listJsonFiles(resultsPath).forEach((file) => {
      const data = readJson(join(resultsPath, file))

      if (data?.ownerId === owner) {
        fs.unlinkSync(join(resultsPath, file))
      }
    })
  }
}

export const saveResult = (data: GameResult, ownerId?: string): void => {
  try {
    const resultsPath = getPath("results")

    if (!fs.existsSync(resultsPath)) {
      fs.mkdirSync(resultsPath)
    }

    fs.writeFileSync(
      join(resultsPath, `${nanoid()}.json`),
      JSON.stringify({ ...data, ownerId }, null, 2),
    )

    console.log(`Saved result for "${data.subject}"`)
  } catch (error) {
    console.error("Failed to save result:", error)
  }
}

type StoredResult = Omit<GameResult, "gameMode"> & { gameMode?: QuizzMode }

export const getResultsMeta = (owner: string): GameResultMeta[] => {
  const resultsPath = getPath("results")

  if (!fs.existsSync(resultsPath)) {
    return []
  }

  const readMeta = (file: string): GameResultMeta | null => {
    const data = readJson(join(resultsPath, file)) as
      | (StoredResult & { ownerId?: string })
      | null

    if (!data || data.ownerId !== owner) {
      return null
    }

    try {
      return {
        id: data.id,
        gameMode: data.gameMode ?? QUIZZ_MODES.QUIZ,
        subject: data.subject,
        date: data.date,
        solo: data.solo === true,
        playerCount: data.players.length,
      }
    } catch {
      return null
    }
  }

  try {
    return listJsonFiles(resultsPath)
      .map(readMeta)
      .filter((meta): meta is GameResultMeta => meta !== null)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  } catch {
    return []
  }
}

export const getResultById = (id: string, owner: string): GameResult => {
  const file = requireFileById("results", id, "errors:result.notFound")
  const data = readJson(join(getPath("results"), file))

  if (!data || data.ownerId !== owner) {
    throw notFound("errors:result.notFound")
  }

  const { ownerId: _ownerId, ...rest } = data

  const result = rest as unknown as StoredResult

  return { ...result, gameMode: result.gameMode ?? QUIZZ_MODES.QUIZ }
}

export const deleteResult = (id: string, owner: string): void => {
  const file = requireFileById("results", id, "errors:result.notFound")
  const data = readJson(join(getPath("results"), file))

  if (!data || data.ownerId !== owner) {
    throw notFound("errors:result.notFound")
  }

  fs.unlinkSync(join(getPath("results"), file))
}

export const saveQuizz = (data: unknown, owner: string): { id: string } => {
  const result = quizzValidator.safeParse(data)

  if (!result.success) {
    throw invalidInput(result.error.issues[0].message)
  }

  const id = nanoid()
  const fileName = normalizeFilename(result.data.subject, { fallback: "quizz" })

  fs.writeFileSync(
    getPath(`quizz/${fileName}-${id}.json`),
    JSON.stringify({ id, ownerId: owner, ...result.data }, null, 2),
  )

  return { id }
}

import { randomBytes } from "crypto"
import z from "zod"

const MIN_SECRET_LENGTH = 32

const optional = (schema: z.ZodString) =>
  z.preprocess((value) => (value === "" ? undefined : value), schema.optional())

const envSchema = z.object({
  SOKI_URL: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().url().default("http://127.0.0.1:3000"),
  ),
  WEB_DIST: optional(z.string().min(1)),
  OFFICIAL_DIR: optional(z.string().min(1)),
  JWT_SECRET: optional(
    z
      .string()
      .min(
        MIN_SECRET_LENGTH,
        `JWT_SECRET must be at least ${MIN_SECRET_LENGTH} characters`,
      ),
  ),
  GAME_SPEED: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.coerce
      .number()
      .positive("GAME_SPEED must be a positive number")
      .default(1),
  ),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  throw new Error(
    `Invalid environment:\n${parsed.error.issues
      .map((issue) => `  - ${issue.message}`)
      .join("\n")}`,
  )
}

export const sokiUrl = parsed.data.SOKI_URL.replace(/\/+$/u, "")

export const webDist = parsed.data.WEB_DIST

export const officialDir = parsed.data.OFFICIAL_DIR

export const gameSpeed = parsed.data.GAME_SPEED

export const jwtSecret =
  parsed.data.JWT_SECRET ?? randomBytes(32).toString("hex")

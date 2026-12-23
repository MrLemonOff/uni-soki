import type { Question } from "@razzia/common/types/game"
import {
  MAX_POINTS,
  NO_TIME_LIMIT,
  QUESTION_TYPES,
  SCORING_MODES,
} from "@razzia/common/constants"
import { estimationAccuracy } from "@razzia/common/questions/estimation"
import {
  isEstimationOptions,
  isMultiOptions,
} from "@razzia/common/questions/options"

export const accuracyOf = (question: Question, answerIds: number[]): number => {
  const solutions = question.solutions ?? []

  if (question.type === QUESTION_TYPES.SINGLE) {
    return answerIds.length === 1 && solutions.includes(answerIds[0]) ? 1 : 0
  }

  if (question.type === QUESTION_TYPES.ESTIMATION) {
    const value = answerIds.at(0)
    const solution = solutions.at(0)

    if (
      value === undefined ||
      solution === undefined ||
      !isEstimationOptions(question.options)
    ) {
      return 0
    }

    return estimationAccuracy(value, solution, question.options.margin)
  }

  const picked = [...new Set(answerIds)]
  const right = picked.filter((id) => solutions.includes(id)).length
  const wrong = picked.length - right
  const mode = isMultiOptions(question.options)
    ? question.options.scoringMode
    : SCORING_MODES.BALANCED

  if (!solutions.length) {
    return 0
  }

  if (mode === SCORING_MODES.STRICT) {
    return right === solutions.length && wrong === 0 ? 1 : 0
  }

  if (mode === SCORING_MODES.LENIENT) {
    return right / solutions.length
  }

  return Math.max((right - wrong) / solutions.length, 0)
}

export const pointsFor = (
  question: Question,
  accuracy: number,
  elapsedMs: number,
  answered: boolean,
): number => {
  if (accuracy > 0) {
    const max = question.maxPoints ?? MAX_POINTS
    const base =
      isEstimationOptions(question.options) || question.time === NO_TIME_LIMIT
        ? max
        : Math.max(0, max - (max / question.time) * (elapsedMs / 1000))

    return Math.round(base * accuracy)
  }

  return answered ? -(question.penalty ?? 0) : 0
}

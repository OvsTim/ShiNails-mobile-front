import {z} from 'zod';

/** GET /api/v1/quiz/position — SuccessEnvelope.data */
const quizPositionDataScheme = z.object({
  stage: z.number().min(1).max(5),
  success: z.boolean(),
});

/** POST /api/v1/quiz/answer — body */
const quizAnswerBodyScheme = z.object({
  answer: z.array(z.number().int().min(1)).min(1),
  stage: z.number().int().min(1).max(4),
});

const quizSuccessEnvelopeScheme = z.object({
  data: z.unknown(),
  message: z.string(),
  success: z.boolean(),
});

const quizPositionEnvelopeScheme = quizSuccessEnvelopeScheme.extend({
  data: quizPositionDataScheme,
});

/** POST /api/v1/quiz/answer — 200 envelope (data may be minimal) */
const quizAnswerSavedEnvelopeScheme = quizSuccessEnvelopeScheme;

export const parseQuizAnswerSavedResponse = function (payload: unknown) {
  return quizAnswerSavedEnvelopeScheme.parse(payload);
};

export const parseQuizPositionResponse = function (payload: unknown) {
  return quizPositionEnvelopeScheme.parse(payload);
};

export {
  quizAnswerBodyScheme,
  quizAnswerSavedEnvelopeScheme,
  quizPositionDataScheme,
  quizPositionEnvelopeScheme,
  quizSuccessEnvelopeScheme,
};

import {
  quizAnswerRequestScheme,
  quizOptionScheme,
  quizQuestionScheme,
  quizResponseScheme,
} from 'scheme/quiz.ts';
import {z} from 'zod';

type QuizQuestion = z.infer<typeof quizQuestionScheme>;
type QuizOption = z.infer<typeof quizOptionScheme>;
type QuizAnswerRequest = z.infer<typeof quizAnswerRequestScheme>;
type QuizResponse = z.infer<typeof quizResponseScheme>;

export type {QuizAnswerRequest, QuizOption, QuizQuestion, QuizResponse};

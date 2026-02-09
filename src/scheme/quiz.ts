import {z} from 'zod';

const quizOptionScheme = z.object({
  id: z.string(),
  tag: z.string(),
  text: z.string(),
});

const quizQuestionScheme = z.object({
  category: z.string(),
  id: z.number(),
  imageUrl: z.string(),
  isMultiple: z.boolean(),
  options: z.array(quizOptionScheme),
  order: z.number(),
  title: z.string(),
  userAnswer: z.array(z.string()).nullable(),
});

const quizAnswerRequestScheme = z.object({
  questionId: z.number(),
  selectedOptions: z.array(z.string()),
});

const quizResponseScheme = z.object({
  questions: z.array(quizQuestionScheme),
  success: z.boolean(),
});

export {
  quizAnswerRequestScheme,
  quizOptionScheme,
  quizQuestionScheme,
  quizResponseScheme,
};

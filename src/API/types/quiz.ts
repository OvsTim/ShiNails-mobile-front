import {quizAnswerBodyScheme, quizPositionDataScheme} from 'scheme/quiz.ts';
import {z} from 'zod';

type QuizPositionData = z.infer<typeof quizPositionDataScheme>;
type QuizAnswerBody = z.infer<typeof quizAnswerBodyScheme>;

export type {QuizAnswerBody, QuizPositionData};

import {axiosApiInstance} from 'api/index.ts';
import type {QuizAnswerBody} from 'api/types';

const getQuizPosition = () =>
  axiosApiInstance.get<unknown>('api/v1/quiz/position');

const postQuizAnswer = (data: QuizAnswerBody) =>
  axiosApiInstance.post<unknown>('api/v1/quiz/answer', data);

export {getQuizPosition, postQuizAnswer};

import {axiosApiInstance} from 'api/index.ts';
import {QuizAnswerRequest, QuizResponse} from 'api/types';

const quizQuestions = () =>
  axiosApiInstance.get<QuizResponse>('quiz/questions');
const quizAnswer = (data: QuizAnswerRequest) =>
  axiosApiInstance.post('quiz/answer', data);
const quizFinish = () => axiosApiInstance.post('quiz/finish');

export {quizAnswer, quizFinish, quizQuestions};

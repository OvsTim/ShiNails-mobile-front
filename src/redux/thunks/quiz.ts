import {createAsyncThunk} from '@reduxjs/toolkit';
import * as API from 'api/requests';
import type {QuizAnswerBody, QuizPositionData} from 'api/types';
import {
  parseQuizAnswerSavedResponse,
  parseQuizPositionResponse,
} from 'scheme/quiz.ts';
import {AppError, handleBaseError} from 'utils/handler.tsx';
import {apiLog} from 'utils/logging';

const quizPositionRequest = createAsyncThunk(
  'quiz/quizPosition',
  async (_, {rejectWithValue}) => {
    try {
      apiLog.info(
        '[quiz] thunk quizPositionRequest → dispatch GET api/v1/quiz/position',
      );
      const response = await API.Quiz.getQuizPosition();
      apiLog.info(
        `[quiz] quizPositionRequest ← raw response ${JSON.stringify(
          response.data,
        )}`,
      );
      const parsed = parseQuizPositionResponse(response.data);
      const data = parsed.data;
      apiLog.info(
        `[quiz] quizPositionRequest ← parsed data ${JSON.stringify(data)}`,
      );
      return data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      apiLog.error(
        `[quiz] thunk quizPositionRequest failed ${error.name}: ${error.message}`,
      );
      return rejectWithValue(error);
    }
  },
);

const quizAnswerRequest = createAsyncThunk(
  'quiz/quizAnswer',
  async (data: QuizAnswerBody, {rejectWithValue}) => {
    try {
      apiLog.info(
        `[quiz] thunk quizAnswerRequest → POST api/v1/quiz/answer ${JSON.stringify(
          data,
        )}`,
      );
      const response = await API.Quiz.postQuizAnswer(data);
      parseQuizAnswerSavedResponse(response.data);
      apiLog.info(
        '[quiz] thunk quizAnswerRequest → refetch GET api/v1/quiz/position',
      );
      const pos = await API.Quiz.getQuizPosition();
      apiLog.info(
        `[quiz] quizAnswerRequest refetch position ← raw ${JSON.stringify(
          pos.data,
        )}`,
      );
      const next = parseQuizPositionResponse(pos.data).data;
      apiLog.info(
        `[quiz] quizAnswerRequest refetch position ← parsed ${JSON.stringify(
          next,
        )}`,
      );
      return next;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      apiLog.error(
        `[quiz] thunk quizAnswerRequest failed ${error.name}: ${error.message}`,
      );
      return rejectWithValue(error);
    }
  },
);

export type {QuizPositionData};
export {quizAnswerRequest, quizPositionRequest};

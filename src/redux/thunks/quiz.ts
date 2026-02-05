import {createAsyncThunk} from '@reduxjs/toolkit';
import * as API from 'api/requests';
import {QuizAnswerRequest} from 'api/types';
import {quizResponseScheme} from 'scheme/quiz.ts';
import {AppError, handleBaseError} from 'utils/handler.tsx';

const quizQuestionsRequest = createAsyncThunk(
  'quiz/quizQuestions',
  async (_, {rejectWithValue}) => {
    try {
      const response = await API.Quiz.quizQuestions();
      return quizResponseScheme.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const quizFinishRequest = createAsyncThunk(
  'quiz/quizFinish',
  async (_, {rejectWithValue}) => {
    try {
      const response = await API.Quiz.quizFinish();
      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const quizAnswerRequest = createAsyncThunk(
  'quiz/quizAnswer',
  async (data: QuizAnswerRequest, {rejectWithValue}) => {
    try {
      const response = await API.Quiz.quizAnswer(data);
      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

export {quizAnswerRequest, quizFinishRequest, quizQuestionsRequest};

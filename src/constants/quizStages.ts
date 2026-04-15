import type {ImageSourcePropType} from 'react-native';
import images from '../assets/images';

export type QuizStageDefinition = {
  imageAr: ImageSourcePropType;
  imageEn: ImageSourcePropType;
  isMultiple: boolean;
  pageType: QuizPageType;
  /** i18n keys under `quiz`: title_N */
  titleKey: string;
  /** i18n keys under `quiz`: caption_N_M — order matches optionIds */
  optionLabelKeys: string[];
  /** Parallel to optionLabelKeys — sent to API */
  optionIds: number[];
  stage: QuizStageNumber;
};

/** API stages 1–4; option ids are 1-based indices expected by POST /api/v1/quiz/answer. */
export type QuizStageNumber = 1 | 2 | 3 | 4;
export type QuizPageType =
  | 'priority'
  | 'format'
  | 'services'
  | 'specialist_trait';

const stage = function (
  n: QuizStageNumber,
  def: Omit<QuizStageDefinition, 'stage' | 'imageEn' | 'imageAr'> & {
    imageKey: keyof typeof images;
  },
): QuizStageDefinition {
  return {
    imageAr: images[def.imageKey],
    imageEn: images[def.imageKey],
    isMultiple: def.isMultiple,
    optionIds: def.optionIds,
    optionLabelKeys: def.optionLabelKeys,
    pageType: def.pageType,
    stage: n,
    titleKey: def.titleKey,
  };
};

export const getQuizStageDef = function (
  stageNum: QuizStageNumber,
): QuizStageDefinition | undefined {
  return QUIZ_STAGES.find(s => s.stage === stageNum);
};

/** Static quiz content (copy from Figma / locales); images are placeholders until design export. */
export const QUIZ_STAGES: readonly QuizStageDefinition[] = [
  stage(1, {
    imageKey: 'quiz_stage_1',
    isMultiple: true,
    optionIds: [1, 2, 3, 4],
    optionLabelKeys: [
      'caption_1_1',
      'caption_1_2',
      'caption_1_3',
      'caption_1_4',
    ],
    pageType: 'priority',
    titleKey: 'title_1',
  }),
  stage(2, {
    imageKey: 'quiz_stage_2',
    isMultiple: false,
    optionIds: [1, 2, 3],
    optionLabelKeys: ['caption_2_1', 'caption_2_2', 'caption_2_3'],
    pageType: 'format',
    titleKey: 'title_2',
  }),
  stage(3, {
    imageKey: 'quiz_stage_3',
    isMultiple: true,
    optionIds: [1, 2, 3, 4, 5, 6, 7],
    optionLabelKeys: [
      'caption_3_1',
      'caption_3_2',
      'caption_3_3',
      'caption_3_4',
      'caption_3_5',
      'caption_3_6',
      'caption_3_7',
    ],
    pageType: 'services',
    titleKey: 'title_3',
  }),
  stage(4, {
    imageKey: 'quiz_stage_4',
    isMultiple: true,
    optionIds: [1, 2, 3, 4],
    optionLabelKeys: [
      'caption_4_1',
      'caption_4_2',
      'caption_4_3',
      'caption_4_4',
    ],
    pageType: 'specialist_trait',
    titleKey: 'title_4',
  }),
];

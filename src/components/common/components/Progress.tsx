import * as NativeProgress from 'react-native-progress';
import {withUnistyles} from 'react-native-unistyles';

export const Progress = withUnistyles(NativeProgress.CircleSnail, theme => ({
  color: theme.text.contrast,
}));

export const ProgressBar = withUnistyles(NativeProgress.Bar, theme => ({
  color: theme.text.contrast,
  unfilledColor: theme.text.placeholder,
}));

export const ProgressBarGreen = withUnistyles(NativeProgress.Bar, theme => ({
  color: theme.text.green,
  unfilledColor: theme.text.placeholder,
}));

export const ProgressDark = withUnistyles(
  NativeProgress.CircleSnail,
  theme => ({
    color: theme.background.green,
  }),
);

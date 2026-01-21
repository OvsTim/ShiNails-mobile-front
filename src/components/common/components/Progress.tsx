import * as NativeProgress from 'react-native-progress';
import {withUnistyles} from 'react-native-unistyles';

export const Progress = withUnistyles(NativeProgress.CircleSnail, theme => ({
  color: theme.text.contrast,
}));

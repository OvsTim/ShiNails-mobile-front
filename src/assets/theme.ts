import {colors} from './colors';
import {fonts} from './fonts';

const themeBase = {
  fonts: fonts,
};

export const darkTheme = {
  ...themeBase,
  accent: {...colors.accent},
  background: {
    ...colors.background,
  },
  button: {
    buttonActivePrimary: colors.background.green,
    buttonActiveSecondary: colors.background.white,
    buttonDisabled: colors.background.green,
    buttonTextColor: colors.text.white,
    buttonTextColorDisabled: colors.text.black,
  },
  colors: {
    ...colors,
    background: colors.background.white,
    border: colors.stroke.primary,
    card: colors.background.card,
    header: colors.background.white,
    linear: [colors.gradient.cyan, colors.gradient.red],
    notification: colors.accent.orange,
    progress: [colors.contrast, colors.text.green],
    text: colors.text.green,
  },
  dark: true,
  gradient: {
    ...colors.gradient,
  },
  stroke: {
    ...colors.stroke,
  },
  text: {
    accent: colors.accent.default,
    contrast: colors.contrast,
    green: colors.accent.green,
    primary: colors.text.black,
    purple: colors.accent.purple,
    red: colors.accent.red,
    yellow: colors.accent.yellow,
  },
} as const;

export const lightTheme = {
  ...themeBase,
  accent: {...colors.accent},
  background: {
    ...colors.background,
  },
  button: {
    buttonActivePrimary: colors.background.green,
    buttonActiveSecondary: colors.background.white,
    buttonDisabled: colors.background.green,
    buttonTextColor: colors.text.white,
    buttonTextColorDisabled: colors.text.black,
  },
  colors: {
    ...colors,
    background: colors.background.white,
    border: colors.stroke.primary,
    card: colors.background.card,
    header: colors.background.transparent,
    inputBackgroundColor: colors.background.input,
    linear: [colors.gradient.cyan, colors.gradient.red],
    notification: colors.accent.orange,
    progress: [colors.contrast, colors.text.green],
    text: colors.text.green,
  },
  dark: true,
  gradient: {
    ...colors.gradient,
  },
  stroke: {
    ...colors.stroke,
  },
  text: {
    accent: colors.accent.default,
    black: colors.text.black,
    brownGrey: colors.text.brownGrey,
    contrast: colors.contrast,
    green: colors.text.green,
    placeholder: '#FFFFFF3D',
    placeholderBrownGray: 'rgba(177, 160, 121,0.5)',
    primary: colors.text.black,
    purple: colors.accent.purple,
    red: colors.accent.red,
    white: colors.background.white,
    yellow: colors.accent.yellow,
  },
} as const;

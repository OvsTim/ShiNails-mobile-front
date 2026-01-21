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
    buttonActivePrimary: colors.background.accent,
    buttonActiveSecondary: colors.background.secondary,
    buttonDisabled: colors.background.accentDisabled,
    buttonTextColor: colors.contrast,
    buttonTextColorDisabled: colors.text.transparent04,
  },
  colors: {
    ...colors,
    background: colors.background.primary,
    border: colors.stroke.primary,
    card: colors.background.secondary,
    header: colors.background.primary,
    linear: [colors.gradient.cyan, colors.gradient.red],
    notification: colors.accent.orange,
    progress: [colors.contrast, colors.text.transparent04],
    text: colors.text.primary,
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
    primary: colors.text.primary,
    purple: colors.accent.purple,
    red: colors.accent.red,
    transparent01: colors.text.transparent01,
    transparent04: colors.text.transparent04,
    transparent05: colors.text.transparent05,
    transparent06: colors.text.transparent06,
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
    buttonActivePrimary: colors.background.accent,
    buttonActiveSecondary: colors.background.secondary,
    buttonDisabled: colors.background.accentDisabled,
    buttonTextColor: colors.contrast,
    buttonTextColorDisabled: colors.text.transparent04,
  },
  colors: {
    ...colors,
    background: colors.background.primary,
    border: colors.stroke.primary,
    card: colors.background.secondary,
    header: colors.background.primary,
    linear: [colors.gradient.cyan, colors.gradient.red],
    notification: colors.accent.orange,
    progress: [colors.contrast, colors.text.transparent04],
  },
  dark: false,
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
    primary: colors.text.primary,
    purple: colors.accent.purple,
    red: colors.accent.red,
    transparent01: colors.text.transparent01,
    transparent04: colors.text.transparent04,
    transparent05: colors.text.transparent05,
    transparent06: colors.text.transparent06,
    yellow: colors.accent.yellow,
  },
} as const;

import {storage, APP_SETTINGS} from 'appRedux/storage';
import {breakpoints, darkTheme, lightTheme} from 'assets';
import {StyleSheet, UnistylesRuntime} from 'react-native-unistyles';

type AppBreakpoints = typeof breakpoints;

type AppThemes = {
  light: typeof lightTheme;
  dark: typeof darkTheme;
};

declare module 'react-native-unistyles' {
  export interface UnistylesBreakpoints extends AppBreakpoints {}
  export interface UnistylesThemes extends AppThemes {}
}

StyleSheet.configure({
  breakpoints: breakpoints,
  settings: {
    initialTheme: () => {
      let theme = storage.getString(APP_SETTINGS.theme);

      if (!theme) {
        theme = UnistylesRuntime.colorScheme;
        storage.set(APP_SETTINGS.theme, theme);
      }

      return (theme as keyof AppThemes) || 'light';
    },
  },
  themes: {
    dark: darkTheme,
    light: lightTheme,
  },
});

import {DefaultTheme} from '@react-navigation/native';
import useAppWithNavigationStateController from 'navigation/AppWithNavigationState/controller';
import Navigator from 'navigation/Navigator';
import {SystemBars} from 'react-native-edge-to-edge';
import {withUnistyles} from 'react-native-unistyles';

const UniNavigator = withUnistyles(Navigator, theme => ({
  theme: {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: theme.background.primary,
      card: theme.background.primary,
      primary: theme.text.primary,
      text: theme.text.primary,
    },
    dark: theme.dark,
  },
}));

const AppWithNavigationState = () => {
  const {ref, onStateChange, onReady, barColor} =
    useAppWithNavigationStateController();

  return (
    <>
      <SystemBars style={barColor} />
      <UniNavigator ref={ref} onReady={onReady} onStateChange={onStateChange} />
    </>
  );
};

export default AppWithNavigationState;

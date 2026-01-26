import 'react-native-gesture-handler';
import {StaticParamList} from '@react-navigation/core';
import {createStaticNavigation} from '@react-navigation/native';
import {
  createStackNavigator,
  StackNavigationOptions,
} from '@react-navigation/stack';
import ApiDemo from 'AppLayer/ApiDemo';
import Main from 'AppLayer/Main';
import {fonts} from 'assets';
import Auth from 'AuthLayer/Auth';
import StartAuth from 'AuthLayer/StartAuth';
import SignUpPager from 'AuthLayer/SignUpPager';
import Login from 'AuthLayer/Login';
import ResetPassword from 'AuthLayer/ResetPassword';
import ConfirmContact from 'AuthLayer/ConfirmContact';
import StartQuiz from 'QuizLayer/StartQuiz';
import EndQuiz from 'QuizLayer/EndQuiz';
import Quiz from 'QuizLayer/Quiz';
import {BackButton} from 'common/components';
import {useIsNotSignedIn, useIsSignedIn} from 'hooks';
import {useIsNotPassOnboarding} from 'hooks/useIsNotPassOnboarding.ts';
import Book from 'OnboardLayer/Book';
import Onboarding from 'OnboardLayer/Onboarding';
import Start from 'OnboardLayer/Start';
import {UnistylesRuntime} from 'react-native-unistyles';
import i18n from 'utils/i18n';
import {en} from 'utils/locales';
import {useIsNotPassedQuiz} from 'hooks/useIsNotPassedQuiz.ts';

const sharedHederOptions: StackNavigationOptions = {
  headerBackButtonDisplayMode: 'minimal',
  headerBackImage: () => <BackButton style={{marginRight: 12}} />,
  headerLeftContainerStyle: {paddingStart: 4},
  headerRightContainerStyle: {paddingEnd: 4},
  headerShadowVisible: false,
  headerStyle: {
    backgroundColor: UnistylesRuntime.getTheme()?.background.bg,
    height: 48 + UnistylesRuntime.insets.top,
  },
  headerTitleAlign: 'left',
  headerTitleStyle: fonts.I20,
};

type ScreenTitleKeys = keyof typeof en.screen_title;

const RootStack = createStackNavigator({
  groups: {
    Start: {
      if: useIsNotPassOnboarding,
      screenOptions: {headerShown: false},
      screens: {
        /* eslint-disable sort-keys-plus/sort-keys */
        Start,
        Onboarding,
        Book,
      },
    },
    AuthLayer: {
      if: useIsNotSignedIn,
      screenOptions: ({route}) => ({
        ...sharedHederOptions,
        headerShown: false,
      }),
      screens: {
        StartAuth,
        SignUpPager,
        Auth,
        Login,
        ResetPassword,
        ConfirmContact,
      },
    },
    Quiz: {
      if: useIsNotPassedQuiz,
      screenOptions: ({route}) => ({
        ...sharedHederOptions,
        headerShown: false,
      }),
      screens: {
        /* eslint-disable sort-keys-plus/sort-keys */
        StartQuiz,
        Quiz,
        EndQuiz,
      },
    },
    LoggedIn: {
      if: useIsSignedIn,
      screenOptions: ({route}) => ({
        ...sharedHederOptions,
        title: i18n.t(`screen_title:${route.name as ScreenTitleKeys}`),
      }),
      screens: {
        /* eslint-disable sort-keys-plus/sort-keys */
        Main,
        ApiDemo,
      },
    },
  },
});

type RootStackParamList = StaticParamList<typeof RootStack>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

export type {RootStackParamList};
export default createStaticNavigation(RootStack);

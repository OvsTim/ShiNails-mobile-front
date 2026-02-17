import 'react-native-gesture-handler';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {StaticParamList} from '@react-navigation/core';
import {createStaticNavigation} from '@react-navigation/native';
import {
  createStackNavigator,
  StackNavigationOptions,
} from '@react-navigation/stack';
import AllServices from 'AppLayer/AllServices';
import ApiDemo from 'AppLayer/ApiDemo';
import SelectDateTime from 'AppLayer/SelectDateTime';
import SelectLocation from 'AppLayer/SelectLocation';
import {fonts} from 'assets';
import Auth from 'AuthLayer/Auth';
import ConfirmContact from 'AuthLayer/ConfirmContact';
import Login from 'AuthLayer/Login';
import ResetCode from 'AuthLayer/ResetCode';
import ResetNewPassword from 'AuthLayer/ResetNewPassword';
import ResetPassword from 'AuthLayer/ResetPassword';
import SignUpPager from 'AuthLayer/SignUpPager';
import StartAuth from 'AuthLayer/StartAuth';
import {BackButton} from 'common/components';
import {useIsNotSignedIn, useIsSignedIn} from 'hooks';
import {useIsNotPassedQuiz} from 'hooks/useIsNotPassedQuiz.ts';
import {useIsNotPassOnboarding} from 'hooks/useIsNotPassOnboarding.ts';
import MyTabBar from 'navigation/MyTabBar.tsx';
import Book from 'OnboardLayer/Book';
import Onboarding from 'OnboardLayer/Onboarding';
import Start from 'OnboardLayer/Start';
import EndQuiz from 'QuizLayer/EndQuiz';
import Quiz from 'QuizLayer/Quiz';
import StartQuiz from 'QuizLayer/StartQuiz';
import {UnistylesRuntime} from 'react-native-unistyles';
import Main from 'TabLayer/Main';
import Profile from 'TabLayer/Profile';
import Reserve from 'TabLayer/Reserve';
import Support from 'TabLayer/Support';
import i18n from 'utils/i18n.ts';
import {en} from 'utils/locales';
import AllMasters from 'AppLayer/AllMasters';
import ConfirmOrder from 'AppLayer/ConfirmOrder';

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
  headerTitleStyle: {
    ...fonts.I20,
    color: UnistylesRuntime.getTheme()?.text.green,
  },
};

type ScreenTitleKeys = keyof typeof en.screen_title;

const TabStack = createBottomTabNavigator({
  screens: {
    /* eslint-disable sort-keys-plus/sort-keys */
    Main,
    Reserve,
    Profile,
    Support,
  },
  screenOptions: {
    headerShown: false,
    tabBarStyle: {position: 'absolute'},
  },
  tabBar: props => <MyTabBar {...props} />,
});

const RootStack = createStackNavigator({
  groups: {
    Start: {
      if: () => Boolean(useIsNotPassOnboarding()),
      screenOptions: {headerShown: false},
      screens: {
        /* eslint-disable sort-keys-plus/sort-keys */
        Start,
        Onboarding,
        Book,
      },
    },
    AuthLayer: {
      if: () => Boolean(useIsNotSignedIn()),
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
        ResetCode,
        ResetNewPassword,
      },
    },
    Quiz: {
      if: () => Boolean(useIsNotPassedQuiz()),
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
      if: () => Boolean(useIsSignedIn()),
      screenOptions: ({route}) => ({
        // headerShown: false,
        ...sharedHederOptions,
        // title: i18n.t(`screen_title:${route.name as ScreenTitleKeys}`),
      }),
      screens: {
        /* eslint-disable sort-keys-plus/sort-keys */
        TabStack: {
          screenOptions: ({route}) => ({
            headerShown: false,
            // ...sharedHederOptions,
            // title: i18n.t(`screen_title:${route.name as ScreenTitleKeys}`),
          }),
          screen: TabStack,
          options: ({route}) => ({
            headerShown: false,
          }),
        },
        AllServices: {
          screen: AllServices,
          options: ({route}) => ({
            title: i18n.t('allServices:title'),
          }),
        },
        SelectDateTime: {
          screen: SelectDateTime,
          options: ({route}) => ({
            title: i18n.t('selectDateAndTime:title'),
          }),
        },
        SelectLocation: {
          screen: SelectLocation,
          options: ({route}) => ({
            title: i18n.t('selectLocation:title'),
          }),
        },
        AllMasters: {
          screen: AllMasters,
          options: ({route}) => ({
            title: i18n.t('allMasters:title'),
          }),
        },
        ConfirmOrder: {
          screen: ConfirmOrder,
          options: ({route}) => ({
            headerShown: false,
          }),
        },
        ApiDemo,
      },
    },
  },
});

type InferredRootParamList = StaticParamList<typeof RootStack>;
type TabStackParamList = StaticParamList<typeof TabStack>;

// Explicit param types for screens that have params (static inference can fail for grouped screens)
type RootStackScreenParams = {
  ConfirmContact: {cred: 'phone' | 'email'; value: string; uid: string};
  ResetCode: {type: 'phone' | 'email'; value: string};
  ResetNewPassword: {resetToken: string};
  AllServices: {categoryId: number};
};

type RootStackParamList = Omit<
  InferredRootParamList,
  keyof RootStackScreenParams
> &
  RootStackScreenParams;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
    interface TabParamList extends TabStackParamList {}
  }
}

export type {RootStackParamList};
export type {TabStackParamList};
export default createStaticNavigation(RootStack);

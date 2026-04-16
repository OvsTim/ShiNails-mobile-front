import 'react-native-gesture-handler';
import {Dimensions, Platform, Text as RNText} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {StaticParamList} from '@react-navigation/core';
import {getDefaultHeaderHeight} from '@react-navigation/elements';
import {createStaticNavigation} from '@react-navigation/native';
import {
  createStackNavigator,
  StackNavigationOptions,
} from '@react-navigation/stack';
import AddAddress from 'AppLayer/AddAddress';
import AddPaymentMethod from 'AppLayer/AddPaymentMethod';
import Addresses from 'AppLayer/Addresses';
import AllMasters from 'AppLayer/AllMasters';
import AllServices from 'AppLayer/AllServices';
import ApiDemo from 'AppLayer/ApiDemo';
import ConfirmOrder from 'AppLayer/ConfirmOrder';
import CreateTicket from 'AppLayer/CreateTicket';
import EditVisit from 'AppLayer/EditVisit';
import GroupBookingAdditionalServices from 'AppLayer/GroupBookingAdditionalServices';
import GroupBookingChooseSpecialist from 'AppLayer/GroupBookingChooseSpecialist';
import History from 'AppLayer/History';
import LeaveFeedback from 'AppLayer/LeaveFeedback';
import MasterDetail from 'AppLayer/MasterDetail';
import NotificationList from 'AppLayer/NotificationList';
import Notifications from 'AppLayer/Notifications';
import PaymentConfirmationWebView from 'AppLayer/PaymentConfirmationWebView';
import PaymentMethods from 'AppLayer/PaymentMethods';
import PurchaseGiftCard from 'AppLayer/PurchaseGiftCard';
import PurchaseGiftCardFinish from 'AppLayer/PurchaseGiftCardFinish';
import QuizPositionLoading from 'AppLayer/QuizPositionLoading';
import SelectDateTime from 'AppLayer/SelectDateTime';
import SelectLocation from 'AppLayer/SelectLocation';
import ServiceDetail from 'AppLayer/ServiceDetail';
import UserGiftCards from 'AppLayer/UserGiftCards';
import YourAccount from 'AppLayer/YourAccount';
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
import {
  useIsAwaitingQuizPosition,
  useIsNotSignedIn,
  useIsSignedIn,
} from 'hooks';
import {useIsNotPassedQuiz} from 'hooks/useIsNotPassedQuiz.ts';
import {useIsNotPassOnboarding} from 'hooks/useIsNotPassOnboarding.ts';
import MyTabBar from 'navigation/MyTabBar.tsx';
import {RootStackParamList as RootStackParamListType} from 'navigation/paramList';
import Book from 'OnboardLayer/Book';
import Onboarding from 'OnboardLayer/Onboarding';
import Start from 'OnboardLayer/Start';
import EndQuiz from 'QuizLayer/EndQuiz';
import Quiz from 'QuizLayer/Quiz';
import StartQuiz from 'QuizLayer/StartQuiz';
import {initialWindowMetrics} from 'react-native-safe-area-context';
import {UnistylesRuntime} from 'react-native-unistyles';
import Main from 'TabLayer/Main';
import Profile from 'TabLayer/Profile';
import Reserve from 'TabLayer/Reserve';
import Support from 'TabLayer/Support';
import i18n from 'utils/i18n.ts';

/**
 * Extra toolbar height beyond React Navigation defaults (iOS 44 / Android 64).
 * iOS uses a larger bump so titles/back controls sit lower in the bar (see All Services, etc.).
 */
const HEADER_TOOLBAR_EXTRA_PT = Platform.select({
  android: 4,
  default: 0,
  ios: 24,
});

/** Match stack header math to the same top inset the navigator uses (avoid Unistyles lag vs SafeArea). */
const headerTopInset = () =>
  Math.max(UnistylesRuntime.insets.top, initialWindowMetrics?.insets.top ?? 0);

const getSharedStackScreenOptions = (): StackNavigationOptions => {
  const layout = Dimensions.get('window');
  const baseHeight = getDefaultHeaderHeight(layout, false, headerTopInset());

  return {
    headerBackButtonDisplayMode: 'minimal',
    headerBackImage: () => <BackButton style={{marginRight: 12}} />,
    headerLeftContainerStyle: {paddingStart: 4},
    headerRightContainerStyle: {paddingEnd: 4},
    headerShadowVisible: false,
    headerStyle: {
      backgroundColor: UnistylesRuntime.getTheme()?.background.bg,
      height: baseHeight + HEADER_TOOLBAR_EXTRA_PT,
    },
    headerTitleAlign: 'left',
    headerTitleStyle: {
      ...fonts.I20,
      color: UnistylesRuntime.getTheme()?.text.green,
    },
  };
};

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

type TabStackParamList = StaticParamList<typeof TabStack>;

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
        ...getSharedStackScreenOptions(),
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
    QuizBootstrap: {
      if: () => Boolean(useIsAwaitingQuizPosition()),
      screenOptions: {headerShown: false},
      screens: {
        QuizPositionLoading,
      },
    },
    Quiz: {
      if: () => Boolean(useIsNotPassedQuiz()),
      screenOptions: ({route}) => ({
        ...getSharedStackScreenOptions(),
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
      screenOptions: () => ({
        // headerShown: false,
        ...getSharedStackScreenOptions(),
        // title: i18n.t(`screen_title:${route.name as ScreenTitleKeys}`),
      }),
      screens: {
        /* eslint-disable sort-keys-plus/sort-keys */
        TabStack: {
          screen: TabStack,
          options: () => ({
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
            title: i18n.t('confirmOrder:title'),
            headerLeft: () => null,
            headerTitleContainerStyle: {
              paddingBottom: 0,
            },
            headerStyle: {
              backgroundColor: UnistylesRuntime.getTheme()?.background.bg,
              height:
                getDefaultHeaderHeight(
                  Dimensions.get('window'),
                  false,
                  headerTopInset(),
                ) +
                HEADER_TOOLBAR_EXTRA_PT +
                0,
            },
            headerTitleStyle: {
              ...fonts.I20,
              color: UnistylesRuntime.getTheme()?.text.green,
              lineHeight: 20,
            },
            headerTitle: ({children}) => (
              <RNText
                numberOfLines={2}
                ellipsizeMode={'clip'}
                style={{
                  ...fonts.I20,
                  color: UnistylesRuntime.getTheme()?.text.green,
                  flexShrink: 1,
                  lineHeight: 20,
                }}>
                {children}
              </RNText>
            ),
          }),
        },
        MasterDetail: {
          screen: MasterDetail,
          options: ({route}) => ({
            headerShown: false,
          }),
        },
        ServiceDetail: {
          screen: ServiceDetail,
          options: ({route}) => ({
            headerShown: false,
          }),
        },
        LeaveFeedback: {
          screen: LeaveFeedback,
          options: ({route}) => ({
            title: i18n.t('leaveFeedback:title'),
          }),
        },
        EditVisit: {
          screen: EditVisit,
          options: ({route}) => ({
            title: i18n.t('main:editVisit'),
          }),
        },
        CreateTicket: {
          screen: CreateTicket,
          options: () => ({
            title: i18n.t('support:needAssistance'),
          }),
        },
        YourAccount: {
          screen: YourAccount,
          options: () => ({
            title: i18n.t('yourAccount:title'),
          }),
        },
        AddAddress: {
          screen: AddAddress,
          options: () => ({
            title: i18n.t('addAddress:title'),
          }),
        },
        Addresses: {
          screen: Addresses,
          options: () => ({
            title: i18n.t('addresses:title'),
          }),
        },
        Notifications: {
          screen: Notifications,
          options: () => ({
            title: i18n.t('notifications:title'),
          }),
        },
        NotificationList: {
          screen: NotificationList,
          options: () => ({
            title: i18n.t('notifications:title'),
          }),
        },
        PaymentMethods: {
          screen: PaymentMethods,
          options: () => ({
            title: i18n.t('paymentMethods:title'),
          }),
        },
        AddPaymentMethod: {
          screen: AddPaymentMethod,
          options: () => ({
            title: i18n.t('addPaymentMethod:title'),
          }),
        },
        PaymentConfirmationWebView: {
          screen: PaymentConfirmationWebView,
          options: () => ({
            title: i18n.t('confirmOrder:paymentConfirmationTitle'),
          }),
        },
        History: {
          screen: History,
          options: () => ({
            title: i18n.t('profile:visitHistory'),
          }),
        },
        PurchaseGiftCard: {
          screen: PurchaseGiftCard,
          options: () => ({
            title: i18n.t('purchaseGiftCard:title'),
          }),
        },
        PurchaseGiftCardFinish: {
          screen: PurchaseGiftCardFinish,
          options: () => ({
            title: i18n.t('purchaseGiftCard:title'),
          }),
        },
        UserGiftCards: {
          screen: UserGiftCards,
          options: () => ({
            title: i18n.t('userGiftCards:title'),
          }),
        },
        GroupBookingAdditionalServices: {
          screen: GroupBookingAdditionalServices,
          options: () => ({
            title: i18n.t('groupBooking:additionalServicesTitle'),
          }),
        },
        GroupBookingChooseSpecialist: {
          screen: GroupBookingChooseSpecialist,
          options: () => ({
            title: i18n.t('groupBooking:chooseSpecialistTitle'),
          }),
        },
        ApiDemo,
      },
    },
  },
});

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamListType {}
    interface TabParamList extends TabStackParamList {}
  }
}

export type {ParamsForScreen, RootStackParamList} from 'navigation/paramList';
export type {TabStackParamList};
export default createStaticNavigation(RootStack);

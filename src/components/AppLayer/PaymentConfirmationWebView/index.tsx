import {FC, useRef} from 'react';
import {View} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {Button, Text} from 'common/components';
import type {RootStackParamList} from 'navigation/paramList';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import {CommonActions} from '@react-navigation/native';
import {WebView} from 'react-native-webview';
import store from 'appRedux';
import {resetBookingSelectionState} from 'appRedux/UserDataSlice';
import {useAppDispatch} from 'appRedux';
import {addBookingToCalendarFromState} from 'utils/calendarBooking';

type Route = RouteProp<RootStackParamList, 'PaymentConfirmationWebView'>;

const PaymentConfirmationWebView: FC = () => {
  const {t} = useTranslation(['confirmOrder']);
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const route = useRoute<Route>();
  const url = route.params?.url ?? '';

  const handledRedirectRef = useRef(false);

  const onDone = () => {
    if (handledRedirectRef.current) return;
    handledRedirectRef.current = true;
    addBookingToCalendarFromState(store.getState()).then(() => {
      dispatch(resetBookingSelectionState());
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{name: 'TabStack'}],
        }),
      );
    });
  };

  if (!url) {
    return (
      <View style={styles.centered}>
        <Text font={'I14'} color={'brownGrey'}>
          {t('confirmOrder:noConfirmationUrl')}
        </Text>
        <Button
          text={t('confirmOrder:done')}
          onPress={() => navigation.goBack()}
        />
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <WebView
        source={{uri: url}}
        style={styles.webview}
        startInLoadingState
        javaScriptEnabled
        domStorageEnabled
        onShouldStartLoadWithRequest={request => {
          console.log('onShouldStartLoadWithRequest',request)
          const targetUrl = request.url ?? '';
          if (targetUrl.startsWith('shinails://')) {
            onDone();
            return false;
          }
          return true;
        }}
        onNavigationStateChange={navState => {
          console.log('onNavigationStateChange',navState)
          if (navState.url?.startsWith('shinails://')) {
            onDone();
          }
        }}
      />
    </View>
  );
};

export default PaymentConfirmationWebView;

const styles = StyleSheet.create((theme, rt) => ({
  centered: {
    flex: 1,
    gap: 16,
    justifyContent: 'center',
    padding: 24,
  },
  flex: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
}));

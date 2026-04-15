import {FC, useEffect, useRef} from 'react';
import {Platform, View} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {CommonActions} from '@react-navigation/native';
import store from 'appRedux';
import {useAppDispatch} from 'appRedux';
import {resetBookingSelectionState} from 'appRedux/UserDataSlice';
import {getPaymentStatusRequest} from 'appRedux/thunks';
import {Button, Text} from 'common/components';
import {useToast} from 'context';
import type {RootStackParamList} from 'navigation/paramList';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import {WebView} from 'react-native-webview';
import {addBookingToCalendarFromState} from 'utils/calendarBooking';

type Route = RouteProp<RootStackParamList, 'PaymentConfirmationWebView'>;

/**
 * iOS WebKit zooms the viewport when a focused control's font size is below 16px.
 * Force a 16px minimum on form controls so focus zoom does not run (Android unchanged).
 */
const IOS_NO_INPUT_FOCUS_ZOOM_JS = `
(function() {
  var a = 'data-shinails-no-input-zoom';
  function inject() {
    if (!document.head || document.querySelector('style[' + a + ']')) return;
    var s = document.createElement('style');
    s.setAttribute(a, '1');
    s.textContent =
      'input,textarea,select,[contenteditable="true"]{font-size:16px!important;}';
    document.head.appendChild(s);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inject);
  } else {
    inject();
  }
})();
`;

const PaymentConfirmationWebView: FC = () => {
  const {t} = useTranslation(['confirmOrder']);
  const {showToast} = useToast();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const route = useRoute<Route>();
  const url = route.params?.url ?? '';
  const mode = route.params?.mode ?? 'order';
  const giftFinishParams = route.params?.giftFinishParams;
  const internalInvoiceId = route.params?.internalInvoiceId;

  const handledRedirectRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      // User might press back while the WebView is still triggering redirects.
      // Avoid resetting booking state after we've left the screen.
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (internalInvoiceId == null) {
      return;
    }
    let cancelled = false;
    const startedAt = Date.now();
    const timeoutMs = 2 * 60 * 1000;
    const intervalMs = 2000;

    const poll = async () => {
      if (cancelled || handledRedirectRef.current || !isMountedRef.current) {
        return;
      }
      if (Date.now() - startedAt >= timeoutMs) {
        onPaymentFailure();
        return;
      }
      try {
        const result = await dispatch(
          getPaymentStatusRequest(internalInvoiceId),
        ).unwrap();
        if (cancelled || handledRedirectRef.current || !isMountedRef.current) {
          return;
        }
        if (result.status === 'paid') {
          onDone();
          return;
        }
        if (result.status === 'failed') {
          onPaymentFailure();
          return;
        }
      } catch {
        // Keep polling on transient backend/network issues during fallback.
      }
      if (!cancelled && !handledRedirectRef.current && isMountedRef.current) {
        setTimeout(poll, intervalMs);
      }
    };

    void poll();
    return () => {
      cancelled = true;
    };
  }, [dispatch, internalInvoiceId]);

  const onPaymentFailure = () => {
    if (handledRedirectRef.current) return;
    handledRedirectRef.current = true;
    if (!isMountedRef.current) return;
    showToast(t('confirmOrder:paymentConfirmationError'), 'error');
    navigation.goBack();
  };

  const onDone = () => {
    if (handledRedirectRef.current) return;
    handledRedirectRef.current = true;
    if (!isMountedRef.current) return;
    if (mode === 'giftCard' && giftFinishParams != null) {
      navigation.navigate('PurchaseGiftCardFinish', giftFinishParams);
      return;
    }

    addBookingToCalendarFromState(store.getState()).then(() => {
      if (!isMountedRef.current) return;
      dispatch(resetBookingSelectionState());
      if (!isMountedRef.current) return;
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{name: 'TabStack'}],
        }),
      );
    });
  };

  const isSuccessUrl = (targetUrl: string) => {
    return (
      targetUrl.startsWith('shinails://payment-success') ||
      targetUrl.startsWith('https://api.shinailconcierge.com/payment-success') ||
      targetUrl.startsWith('https://api.shinailconcierge.com/payment/success')
    );
  };

  const isFailureUrl = (targetUrl: string) => {
    return (
      targetUrl.startsWith('shinails://payment-failure') ||
      targetUrl.startsWith('https://api.shinailconcierge.com/payment-failure') ||
      targetUrl.startsWith('https://api.shinailconcierge.com/payment/failure')
    );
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
        originWhitelist={['*']}
        startInLoadingState
        javaScriptEnabled
        domStorageEnabled
        {...(Platform.OS === 'ios'
          ? {
              injectedJavaScript: IOS_NO_INPUT_FOCUS_ZOOM_JS,
              injectedJavaScriptBeforeContentLoaded: IOS_NO_INPUT_FOCUS_ZOOM_JS,
            }
          : {})}
        onShouldStartLoadWithRequest={request => {
          console.log('request', request);
          const targetUrl = request.url ?? '';
          if (isSuccessUrl(targetUrl)) {
            onDone();
            return false;
          }

          if (isFailureUrl(targetUrl)) {
            onPaymentFailure();
            return false;
          }

          return true;
        }}
        onNavigationStateChange={navState => {
          console.log('navState', navState);
          const navUrl = navState.url ?? '';
          if (isSuccessUrl(navUrl)) {
            onDone();
          } else if (isFailureUrl(navUrl)) {
            onPaymentFailure();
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

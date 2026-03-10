import {FC} from 'react';
import {View} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {Button, Text} from 'common/components';
import type {RootStackParamList} from 'navigation/paramList';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import {CommonActions} from '@react-navigation/native';
import {WebView} from 'react-native-webview';

type Route = RouteProp<RootStackParamList, 'PaymentConfirmationWebView'>;

const PaymentConfirmationWebView: FC = () => {
  const {t} = useTranslation(['confirmOrder']);
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const url = route.params?.url ?? '';

  const onDone = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{name: 'TabStack'}],
      }),
    );
  };

  if (!url) {
    return (
      <View style={styles.centered}>
        <Text font={'I14'} color={'brownGrey'}>
          {t('confirmOrder:noConfirmationUrl')}
        </Text>
        <Button text={t('confirmOrder:done')} onPress={onDone} />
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
      />
      <View style={styles.footer}>
        <Button
          text={t('confirmOrder:done')}
          onPress={onDone}
          style={styles.button}
        />
      </View>
    </View>
  );
};

export default PaymentConfirmationWebView;

const styles = StyleSheet.create((theme, rt) => ({
  button: {
    marginTop: 8,
  },
  centered: {
    flex: 1,
    gap: 16,
    justifyContent: 'center',
    padding: 24,
  },
  flex: {
    flex: 1,
  },
  footer: {
    paddingBottom: rt.insets.bottom + 16,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  webview: {
    flex: 1,
  },
}));

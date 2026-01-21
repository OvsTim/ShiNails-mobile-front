import 'react-native-gesture-handler';
import 'utils/zod';
import 'utils/unistyles';
import {createElement, FC, ReactNode} from 'react';
import store from 'appRedux';
import {ToastProvider} from 'context';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {enableScreens} from 'react-native-screens';
import {StyleSheet} from 'react-native-unistyles';
import {Provider} from 'react-redux';
import {persistStore} from 'redux-persist';
import {PersistGate} from 'redux-persist/integration/react';
import ErrorBoundary from './src/components/ErrorLayer/ErrorBoundary';
import ErrorScreen from './src/components/ErrorLayer/ErrorScreen';
import AppWithNavigationState from './src/navigation/AppWithNavigationState';

enableScreens();

const persistor = persistStore(store);

const providers = [ToastProvider];

const Providers: FC<{children: ReactNode}> = ({children}) =>
  providers.reduceRight(
    (acc, provider) => createElement(provider, {children: acc}),
    children,
  );

const App = () => (
  <Provider store={store}>
    <PersistGate loading={null} persistor={persistor}>
      <GestureHandlerRootView style={styles.flex}>
        <SafeAreaProvider>
          <ErrorBoundary FallbackComponent={ErrorScreen}>
            <Providers>
              <AppWithNavigationState />
            </Providers>
          </ErrorBoundary>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </PersistGate>
  </Provider>
);

const styles = StyleSheet.create({flex: {flex: 1}});
export default App;

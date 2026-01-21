import {createContext, useContext, useReducer, ReactNode, FC} from 'react';
import {View, StyleSheet} from 'react-native';
import {Toast, ToastType} from 'common/components';

interface ToastState {
  visible: boolean;
  message: string;
  type: ToastType;
}

let showToastHandler: ToastContextProps['showToast'];
let hideToastHandler: ToastContextProps['hideToast'];
let resetToastHandler: ToastContextProps['resetToast'];

const initialState: ToastState = {
  message: '',
  type: 'none',
  visible: false,
};

type ToastAction =
  | {type: 'SHOW_TOAST'; payload: {message: string; toastType: ToastType}}
  | {type: 'HIDE_TOAST'}
  | {type: 'RESET_TOAST'};

const toastReducer = (state: ToastState, action: ToastAction): ToastState => {
  switch (action.type) {
    case 'SHOW_TOAST':
      return {
        message: action.payload.message,
        type: action.payload.toastType,
        visible: true,
      };
    case 'HIDE_TOAST':
      return {
        ...state,
        visible: false,
      };
    case 'RESET_TOAST':
      return initialState;
    default:
      return state;
  }
};

interface ToastContextProps {
  state: ToastState;
  showToast: (message: string, type: ToastType) => void;
  hideToast: () => void;
  resetToast: () => void;
}

const ToastContext = createContext<ToastContextProps>({
  hideToast: () => {},
  resetToast: () => {},
  showToast: () => {},
  state: initialState,
});

export const getToastContext = () => {
  if (!showToastHandler || !hideToastHandler || !resetToastHandler) {
    throw new Error('ToastContext is not initialized');
  }

  return {
    hideToast: hideToastHandler,
    resetToast: resetToastHandler,
    showToast: showToastHandler,
  };
};

export const ToastProvider: FC<{children: ReactNode}> = ({children}) => {
  const [state, dispatch] = useReducer(toastReducer, initialState);

  const showToast = (message: string, type: ToastType) =>
    dispatch({payload: {message, toastType: type}, type: 'SHOW_TOAST'});
  const hideToast = () => dispatch({type: 'HIDE_TOAST'});
  const resetToast = () => dispatch({type: 'RESET_TOAST'});

  // eslint-disable-next-line react-compiler/react-compiler
  showToastHandler = showToast;
  hideToastHandler = hideToast;
  resetToastHandler = resetToast;

  return (
    <ToastContext.Provider value={{hideToast, resetToast, showToast, state}}>
      {children}
      <View style={styles.portalContainer} pointerEvents="box-none">
        <Toast
          visible={state.visible}
          message={state.message}
          type={state.type}
          onHide={hideToast}
        />
      </View>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);

const styles = StyleSheet.create({
  portalContainer: {
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 9999,
  },
});

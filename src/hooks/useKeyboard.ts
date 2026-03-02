import {useLayoutEffect, useState} from 'react';
import {Keyboard, Platform} from 'react-native';

export const useKeyboard = () => {
  const [height, setHeight] = useState<number>(0);

  useLayoutEffect(() => {
    const willShow = Keyboard.addListener('keyboardWillShow', event => {
      setHeight(Platform.OS === 'ios' ? event.endCoordinates.height : 0);
    });
    const didShow = Keyboard.addListener('keyboardDidShow', event => {
      setHeight(event.endCoordinates.height);
    });
    return () => {
      willShow.remove();
      didShow.remove();
    };
  }, []);

  useLayoutEffect(() => {
    const subscription = Keyboard.addListener('keyboardWillHide', () => {
      setHeight(0);
    });

    return () => subscription.remove();
  }, []);

  return {height};
};

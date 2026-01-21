import {useEffect, useState} from 'react';
import {Keyboard} from 'react-native';

export const useKeyboard = () => {
  const [height, setHeight] = useState<number>(0);

  useEffect(() => {
    const subscription = Keyboard.addListener('keyboardDidShow', event => {
      setHeight(event.endCoordinates.height);
    });

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const subscription = Keyboard.addListener('keyboardDidHide', () => {
      setHeight(0);
    });

    return () => subscription.remove();
  }, []);

  return {height};
};

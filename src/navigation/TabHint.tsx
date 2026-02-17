import {useMemo} from 'react';
import {Pressable, useWindowDimensions, View} from 'react-native';
import {BlurView} from '@sbaiahmed1/react-native-blur';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {setHiddenHints} from 'appRedux/UserDataSlice.ts';
import {Text} from 'common/components';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';

const EMPTY_HIDDEN_HINTS: number[] = [];

type Props = {
  index: number;
};

const TabHint = ({index}: Props) => {
  const dispatch = useAppDispatch();
  const hiddenHints = useAppSelector(
    state => state.data.hiddenHints ?? EMPTY_HIDDEN_HINTS,
  );
  const {t} = useTranslation(['tabHints']);

  const title = useMemo(() => {
    switch (index) {
      case 0:
        return t('mainTitle');
      case 1:
        return t('reserveTitle');
      case 2:
        return t('profileTitle');
      default:
        return t('supportTitle');
    }
  }, [index, t]);

  const subtitle = useMemo(() => {
    switch (index) {
      case 0:
        return t('mainSubtitle');
      case 1:
        return t('reserveSubtitle');
      case 2:
        return t('profileSubtitle');
      default:
        return t('supportSubtitle');
    }
  }, [index, t]);

  const isVisible = useMemo(() => {
    return !hiddenHints?.includes(index);
  }, [hiddenHints, index]);

  if (!isVisible) return null;

  return (
    <Pressable
      style={StyleSheet.absoluteFillObject}
      onPress={() => {
        dispatch(setHiddenHints(index));
      }}>
      <BlurView blurType={'light'} blurAmount={30}         style={StyleSheet.absoluteFillObject}>
        <View style={styles.container}>
          <Text style={styles.title} font={'I14Semibold'}>
            {title}
          </Text>
          <Text style={styles.subtitle} font={'I12'}>
            {subtitle}
          </Text>
        </View>
      </BlurView>
    </Pressable>
  );
};

export default TabHint;

const styles = StyleSheet.create((theme, rt) => ({
  container: {
    alignSelf: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 20,
    // bottom: Platform.OS === 'ios' ? -rt.screen.height + 200 : rt.insets.bottom,
    gap: 8,

    padding: 16,

    position: 'absolute',
    shadowColor: '#000',
    shadowOffset: {
      height: 1,
      width: 0,
    },
    shadowOpacity: 0.18,
    shadowRadius: 1.0,
    top: rt.screen.height - 200,
    width: rt.screen.width - 32,
  },
  subtitle: {color: theme.text.brownGrey, textAlign: 'center'},
  title: {color: theme.text.green, textAlign: 'center'},
}));

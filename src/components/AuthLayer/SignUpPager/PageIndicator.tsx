import {StyleProp, useWindowDimensions, View, ViewStyle} from 'react-native';
import {ProgressBar, ProgressBarGreen} from 'common/components/Progress.tsx';
import {StyleSheet} from 'react-native-unistyles';

type Props = {
  page: number;
  size: number;
  containerStyle?: StyleProp<ViewStyle>;
  type?: 'white' | 'green';
};

const PageIndicator = ({
  page,
  size,
  containerStyle = {},
  type = 'white',
}: Props) => {
  const {width} = useWindowDimensions();

  return (
    <View style={[styles.container(type), containerStyle]}>
      {Array.from(Array(size).keys()).map((it, index) =>
        page === index ? (
          type === 'white' ? (
            <ProgressBar
              key={it}
              borderWidth={0}
              indeterminate
              borderRadius={2}
              height={4}
              width={width / size - 20}
            />
          ) : (
            <ProgressBarGreen
              key={it}
              borderWidth={0}
              indeterminate
              borderRadius={2}
              height={4}
              width={width / size - 20}
            />
          )
        ) : (
          <View
            key={it}
            style={
              page > index ? styles.activePage(type) : styles.inactivePage(type)
            }
          />
        ),
      )}
    </View>
  );
};

export default PageIndicator;

const styles = StyleSheet.create((theme, rt) => ({
  activePage: (type: 'white' | 'green') => ({
    backgroundColor:
      type === 'white' ? theme.background.white : theme.background.green,
    borderRadius: 2,
    flex: 1,
    height: 4,
  }),
  container: () => ({
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 14,
    justifyContent: 'center',
    width: '90%',
  }),
  inactivePage: (type: 'white' | 'green') => ({
    backgroundColor:
      type === 'white' ? theme.background.white : theme.background.green,
    borderRadius: 2,
    flex: 1,
    height: 4,
    opacity: 0.24,
  }),
}));

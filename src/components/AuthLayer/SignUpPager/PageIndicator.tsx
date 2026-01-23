import {StyleProp, useWindowDimensions, View, ViewStyle} from 'react-native';
import {ProgressBar} from 'common/components/Progress.tsx';
import {StyleSheet} from 'react-native-unistyles';

type Props = {
  page: number;
  size: number;
  containerStyle?: StyleProp<ViewStyle>;
};

const PageIndicator = ({page, size, containerStyle = {}}: Props) => {
  const {width} = useWindowDimensions();

  return (
    <View style={[styles.container, containerStyle]}>
      {Array.from(Array(size).keys()).map((it, index) =>
        page === index ? (
          <ProgressBar
            key={it}
            borderWidth={0}
            indeterminate
            borderRadius={2}
            height={4}
            width={width / size - 20}
          />
        ) : (
          <View
            key={it}
            style={page > index ? styles.activePage : styles.inactivePage}
          />
        ),
      )}
    </View>
  );
};

export default PageIndicator;

const styles = StyleSheet.create((theme, rt) => ({
  activePage: {
    backgroundColor: theme.background.white,
    borderRadius: 2,
    flex: 1,
    height: 4,
  },
  container: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 14,
    justifyContent: 'center',
    width: '90%',
  },
  inactivePage: {
    backgroundColor: theme.background.white,
    borderRadius: 2,
    flex: 1,
    height: 4,
    opacity: 0.24,
  },
}));

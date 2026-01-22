import {
  Animated,
  StyleSheet,
  useWindowDimensions,
  View,
  ViewStyle,
} from 'react-native';
export interface ExpandingDotProps {
  data: Array<Object>;
  scrollX: Animated.Value;
  containerStyle: ViewStyle;
  dotStyle: ViewStyle;
  inActiveDotOpacity?: number;
  inActiveDotColor?: string;
  expandingDotWidth?: number;
  activeDotColor?: string;
}

const ExpandingDot = ({
  scrollX,
  data,
  dotStyle,
  containerStyle,
  inActiveDotOpacity,
  inActiveDotColor,
  expandingDotWidth,
  activeDotColor,
}: ExpandingDotProps) => {
  const {width} = useWindowDimensions();

  const defaultProps = {
    activeDotColor: activeDotColor || '#697B48',
    dotWidth: (dotStyle.width as number) || 10,
    expandingDotWidth: expandingDotWidth || 20,
    inActiveDotColor: inActiveDotColor || '#697B48',
    inActiveDotOpacity: inActiveDotOpacity || 0.5,
  };

  return (
    <View
      pointerEvents={'none'}
      style={[styles.containerStyle, containerStyle]}>
      {data.map((_, index) => {
        const inputRange = [
          (index - 1) * width,
          index * width,
          (index + 1) * width,
        ];

        const colour = scrollX.interpolate({
          inputRange,
          extrapolate: 'clamp',
          outputRange: [
            defaultProps.inActiveDotColor,
            defaultProps.activeDotColor,
            defaultProps.inActiveDotColor,
          ],
        });
        const opacity = scrollX.interpolate({
          inputRange,
          extrapolate: 'clamp',
          outputRange: [
            defaultProps.inActiveDotOpacity,
            1,
            defaultProps.inActiveDotOpacity,
          ],
        });
        const expand = scrollX.interpolate({
          inputRange,
          extrapolate: 'clamp',
          outputRange: [
            defaultProps.dotWidth,
            defaultProps.expandingDotWidth,
            defaultProps.dotWidth,
          ],
        });

        return (
          <Animated.View
            key={`dot-${index}`}
            style={[
              styles.dotStyle,
              dotStyle,
              {width: expand},
              {opacity},
              {backgroundColor: colour},
            ]}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  containerStyle: {
    alignSelf: 'center',
    bottom: 20,
    flexDirection: 'row',
    position: 'absolute',
  },
  dotStyle: {
    borderRadius: 5,
    height: 10,
    marginHorizontal: 5,
    width: 10,
  },
});

export default ExpandingDot;

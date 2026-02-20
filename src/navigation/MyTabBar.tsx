import {View} from 'react-native';
import {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import {PlatformPressable} from '@react-navigation/elements';
import {useLinkBuilder, useTheme} from '@react-navigation/native';
import {StyleSheet} from 'react-native-unistyles';
import HomeActive from '../assets/svg/tabs/HomeActive.tsx';
import HomeInactive from '../assets/svg/tabs/HomeInactive.tsx';
import ProfileActive from '../assets/svg/tabs/ProfileActive.tsx';
import ProfileInactive from '../assets/svg/tabs/ProfileInactive.tsx';
import ReserveActive from '../assets/svg/tabs/ReserveActive.tsx';
import ReserveInactive from '../assets/svg/tabs/ReserveInactive.tsx';
import SupportActive from '../assets/svg/tabs/SupportActive.tsx';
import SupportInactive from '../assets/svg/tabs/SupportIncative.tsx';

const MyTabBar = ({state, descriptors, navigation}: BottomTabBarProps) => {
  const {colors} = useTheme();
  const {buildHref} = useLinkBuilder();

  return (
    <View style={styles.container}>
      {state.routes.map((route, index) => {
        const {options} = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined
            ? options.tabBarLabel
            : options.title !== undefined
            ? options.title
            : route.name;

        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            canPreventDefault: true,
            target: route.key,
            type: 'tabPress',
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            target: route.key,
            type: 'tabLongPress',
          });
        };

        return (
          <PlatformPressable
            key={route.key}
            href={buildHref(route.name, route.params)}
            accessibilityState={isFocused ? {selected: true} : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            testID={options.tabBarButtonTestID}
            onPress={onPress}
            onLongPress={onLongPress}
            style={styles.tabPressable}>
            {isFocused && index === 0 ? (
              <HomeActive />
            ) : !isFocused && index === 0 ? (
              <HomeInactive />
            ) : isFocused && index === 1 ? (
              <ReserveActive />
            ) : !isFocused && index === 1 ? (
              <ReserveInactive />
            ) : isFocused && index === 2 ? (
              <ProfileActive />
            ) : !isFocused && index === 2 ? (
              <ProfileInactive />
            ) : isFocused && index === 3 ? (
              <SupportActive />
            ) : (
              <SupportInactive />
            )}
          </PlatformPressable>
        );
      })}
    </View>
  );
};

export default MyTabBar;
const styles = StyleSheet.create((theme, rt) => ({
  container: {
    alignItems: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 26,
    bottom: rt.insets.bottom + 16,
    elevation: 1,
    flexDirection: 'row',
    height: 52,
    left: 16,
    position: 'absolute',
    right: 16,
    shadowColor: '#000',
    shadowOffset: {
      height: 1,
      width: 0,
    },
    shadowOpacity: 0.18,
    shadowRadius: 1.0,
  },
  tabPressable: {
    alignItems: 'center',
    flex: 1,
  },
}));

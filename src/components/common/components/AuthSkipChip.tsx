import {FC} from 'react';
import {
  ActivityIndicator,
  StyleProp,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import {colors} from 'assets';
import {StyleSheet} from 'react-native-unistyles';
import {Text} from './Text';

type Props = {
  label: string;
  loading?: boolean;
  disabled?: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/**
 * Skip / guest entry control — matches Figma (Вход / Регистрация): white pill, Involve 12 / 500, brand green text.
 */
export const AuthSkipChip: FC<Props> = ({
  label,
  loading = false,
  disabled = false,
  onPress,
  style,
  testID,
}) => {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled || loading}
      onPress={onPress}
      style={[styles.chip, style]}
      testID={testID}>
      {loading ? (
        <ActivityIndicator color={colors.text.green} size={'small'} />
      ) : (
        <Text font={'I12'} style={styles.label}>
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create(theme => ({
  chip: {
    alignItems: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 10,
    justifyContent: 'center',
    minHeight: 25,
    minWidth: 44,
    paddingBottom: 4,
    paddingHorizontal: 8,
    paddingTop: 5,
  },
  label: {
    color: colors.text.green,
    textAlign: 'center',
  },
}));

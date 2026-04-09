import {FC} from 'react';
import {View} from 'react-native';
import {Text} from 'common/components';
import {StyleSheet} from 'react-native-unistyles';
import Star from '../../../assets/svg/Star.tsx';

export type ReviewCardProps = {
  userName: string;
  rating: number;
  comment: string;
};

export const ReviewCard: FC<ReviewCardProps> = ({
  userName,
  rating,
  comment,
}) => (
  <View style={styles.container}>
    <View style={styles.row}>
      <Text font={'I14'}>{userName}</Text>
      <View style={styles.ratingRow}>
        <Star />
        <Text font={'I14'}>{rating}</Text>
      </View>
    </View>
    <Text font={'I14'}>{comment}</Text>
  </View>
);

const styles = StyleSheet.create((theme, rt) => ({
  container: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 8,
    marginVertical: 5,
    padding: 16,
  },
  ratingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
}));

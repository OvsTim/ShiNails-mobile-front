import {FlatList, Image, View} from 'react-native';
import {Text} from 'common/components';
import CheckItem from 'QuizLayer/Quiz/CheckItem.tsx';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import type {QuizStageDefinition} from '../../../constants/quizStages';

type Props = {
  index: number;
  onSelectionChange: (selectedOptionIds: number[]) => void;
  rtl: boolean;
  selectedOptionIds: number[];
  stageDef: QuizStageDefinition;
};

const QuizPage = ({
  index,
  onSelectionChange,
  rtl,
  selectedOptionIds,
  stageDef,
}: Props) => {
  const {t} = useTranslation(['quiz']);
  const headerImage = rtl ? stageDef.imageAr : stageDef.imageEn;

  const toggleOption = (optionId: number) => {
    if (stageDef.isMultiple) {
      const set = new Set(selectedOptionIds);
      if (set.has(optionId)) {
        set.delete(optionId);
      } else {
        set.add(optionId);
      }

      onSelectionChange([...set].sort((a, b) => a - b));
    } else {
      onSelectionChange(selectedOptionIds[0] === optionId ? [] : [optionId]);
    }
  };

  const options = stageDef.optionIds.map((id, i) => ({
    id,
    label: t(stageDef.optionLabelKeys[i] as never),
  }));

  return (
    <View style={styles.containerPage} key={index}>
      <Image
        resizeMode="cover"
        source={headerImage}
        style={styles.headerImage}
      />
      <Text style={styles.txtTitle} font={'I20'}>
        {t(stageDef.titleKey as never)}
      </Text>
      <FlatList
        data={options}
        keyExtractor={item => String(item.id)}
        renderItem={({item}) => (
          <CheckItem
            isMultiple={stageDef.isMultiple}
            label={item.label}
            selected={selectedOptionIds.includes(item.id)}
            onToggle={() => toggleOption(item.id)}
          />
        )}
        style={styles.flatlist}
      />
    </View>
  );
};

export default QuizPage;

const styles = StyleSheet.create((theme, rt) => ({
  containerPage: {
    alignItems: 'center',
    flex: 1,
  },
  flatlist: {
    paddingHorizontal: 32,
    width: '100%',
  },
  headerImage: {
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    height: rt.screen.height / 2.5,
    width: '100%',
  },
  txtTitle: {
    alignSelf: 'center',
    color: theme.text.green,
    marginHorizontal: 25,
    marginTop: 20,
    textAlign: 'center',
  },
}));

import {FlatList, TouchableOpacity, View} from 'react-native';
import ServiceCardHalf from 'AppLayer/AllServices/ServiceCardHalf.tsx';
import useEditServiceController from 'AppLayer/EditVisit/controller.ts';
import {Button, Text} from 'common/components';
import {ProgressDark} from 'common/components/Progress.tsx';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';

const EditVisit = () => {
  const {t} = useTranslation(['allServices']);
  const controller = useEditServiceController();

  const renderHeader = () => {
    return (
      <View>
        <Text style={styles.caption} font={'I14'}>
          {t('allServices:caption')}
        </Text>
        <View style={styles.categoryRow}>
          {controller.categories.map(it => (
            <TouchableOpacity
              key={it.id}
              onPress={() => controller.setSelectedCategory(it.id)}
              style={
                controller.selectedCategory === it.id
                  ? styles.categoryTouchableSelected
                  : styles.categoryTouchable
              }>
              <Text font={'I14'} style={styles.categoryText}>
                {it.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderEmpty = () => {
    if (controller.isServicesLoading) {
      return (
        <View style={styles.loader}>
          <ProgressDark />
        </View>
      );
    }

    return (
      <View style={styles.emptyState}>
        <Text font={'I16Semibold'} style={styles.emptyTitle}>
          {t('noServicesInCategoryTitle')}
        </Text>
        <Text font={'I14'} style={styles.emptyCaption}>
          {t('noServicesInCategoryCaption')}
        </Text>
      </View>
    );
  };

  const renderListFooter = () => {
    if (!controller.isServicesLoadingMore || !controller.hasNextPage) {
      return null;
    }

    return (
      <View style={styles.footerLoader}>
        <ProgressDark />
      </View>
    );
  };

  return (
    <View style={styles.topContainer}>
      <FlatList
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderListFooter}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.container}
        columnWrapperStyle={styles.columnWrapper}
        data={controller.fullServices}
        keyExtractor={item => String(item.id)}
        numColumns={2}
        onEndReached={controller.loadMoreServices}
        onEndReachedThreshold={0.3}
        renderItem={({item}) => <ServiceCardHalf service={item} />}
      />
      {controller.isContinueVisible ? (
        <Button
          loading={controller.loadingContinue}
          onPress={controller.onContinuePressed}
          text={t('allServices:continue')}
          style={styles.continueBtn}
        />
      ) : null}
    </View>
  );
};

export default EditVisit;
const GAP = 10;
const HORIZONTAL_PADDING = 16;
const styles = StyleSheet.create((theme, rt) => ({
  caption: {
    color: theme.text.brownGrey,
    marginBottom: 24,
    marginTop: 12,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  categoryText: {
    color: theme.text.green,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  categoryTouchable: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
  },
  categoryTouchableSelected: {
    borderColor: theme.background.green,
    borderRadius: 20,
    borderWidth: 1,
  },
  columnWrapper: {
    gap: GAP,
    marginBottom: GAP,
  },
  container: {
    paddingBottom: rt.insets.bottom + 100,
    paddingHorizontal: HORIZONTAL_PADDING,
  },
  continueBtn: {
    alignSelf: 'center',
    bottom: rt.insets.bottom + 16,
    position: 'absolute',
    width: rt.screen.width - 32,
  },
  emptyCaption: {
    color: theme.text.brownGrey,
    marginTop: 8,
    textAlign: 'center',
  },
  emptyState: {
    alignItems: 'center',
    alignSelf: 'center',
    maxWidth: 320,
    paddingHorizontal: 16,
    paddingVertical: 32,
    width: '100%',
  },
  emptyTitle: {
    color: theme.text.green,
    textAlign: 'center',
  },
  footerLoader: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 12,
    paddingTop: 8,
    width: '100%',
  },
  loader: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  topContainer: {
    alignItems: 'center',
    backgroundColor: theme.background.bg,
    flex: 1,
  },
}));

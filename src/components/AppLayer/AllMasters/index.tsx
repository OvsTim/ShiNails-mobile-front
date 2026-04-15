import {ActivityIndicator, FlatList, TouchableOpacity, View} from 'react-native';
import useAllMastersController from 'AppLayer/AllMasters/controller.tsx';
import {Button, DialogView, Text} from 'common/components';
import {ProgressDark} from 'common/components/Progress.tsx';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import MasterCard from 'TabLayer/Main/MasterCard.tsx';

const AllMasters = () => {
  const controller = useAllMastersController();
  const {t} = useTranslation(['allMasters']);

  const renderHeader = () => {
    return (
      <View style={styles.header}>
        <Text style={styles.subtitle} font={'I14'}>
          {t('allMasters:subtitle')}
        </Text>
        <Text style={styles.caring} font={'I20'}>
          {t('allMasters:caringMasters')}
        </Text>
        {controller.showCategoryPicker ? (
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
        ) : null}
      </View>
    );
  };

  const renderEmpty = () => {
    if (!controller.mastersLoading) {
      return null;
    }

    return (
      <View style={styles.loader}>
        <ProgressDark />
      </View>
    );
  };

  const renderFooter = () => {
    if (!controller.mastersLoadingMore || !controller.mastersHasNextPage) {
      return null;
    }

    return (
      <View style={styles.footerLoader}>
        <ProgressDark />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        data={controller.list}
        keyExtractor={item => String(item.id)}
        initialNumToRender={8}
        ListFooterComponent={renderFooter}
        windowSize={6}
        maxToRenderPerBatch={8}
        onEndReached={controller.loadMoreMasters}
        onEndReachedThreshold={0.3}
        renderItem={({item}) => (
          <MasterCard
            isAllMasters
            specialist={item}
            getSlotForSpecialist={controller.getSlotForSpecialist}
            onToggleMasterForSlots={controller.toggleMaster}
          />
        )}
      />
      {controller.editSlotsLoading ? (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" />
        </View>
      ) : null}
      {controller.isEdit && controller.isEditContinueVisible ? (
        <Button
          loading={controller.loadingEditContinue}
          onPress={controller.onEditContinuePressed}
          style={styles.continueBtn}
          text={t('allMasters:continue')}
        />
      ) : !controller.isEdit && controller.isContinueVisible ? (
        <Button
          loading={controller.loadingContinue}
          onPress={controller.onContinuePressed}
          style={styles.continueBtn}
          text={t('allMasters:continue')}
        />
      ) : !controller.isEdit && controller.isGoToServicesVisible ? (
        <Button
          onPress={controller.onGoToServicesPressed}
          style={styles.continueBtn}
          text={t('allMasters:next')}
        />
      ) : null}

      <DialogView
        isVisible={controller.wrongMasterModalVisible}
        modalStyle={{}}
        onBackButtonPress={controller.onDismissWrongMasterModal}
        onBackdropPress={controller.onDismissWrongMasterModal}
        onSwipeComplete={controller.onDismissWrongMasterModal}
        onModalHide={controller.onDismissWrongMasterModal}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle} font={'I20'} color={'green'}>
            {t('wrongMasterModalTitle')}
          </Text>
          <Text style={styles.modalSubtitle} font={'I14'} color={'brownGrey'}>
            {t('wrongMasterModalCaption')}
          </Text>
          <Button
            onPress={controller.onDismissWrongMasterModal}
            style={styles.modalButton}
            text={t('wrongMasterModalGotIt')}
          />
        </View>
      </DialogView>
    </View>
  );
};

export default AllMasters;

const styles = StyleSheet.create((theme, rt) => ({
  caring: {
    color: theme.text.green,
  },
  footerLoader: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 12,
    paddingTop: 8,
    width: '100%',
  },
  container: {
    flex: 1,
  },
  continueBtn: {
    alignSelf: 'center',
    bottom: rt.insets.bottom + 16,
    position: 'absolute',
    width: rt.screen.width - 32,
  },
  header: {
    gap: 12,
    marginTop: 12,
    paddingHorizontal: 16,
  },
  listContent: {
    paddingBottom: rt.insets.bottom + 100,
  },
  loader: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center',
  },
  modalButton: {
    marginTop: 16,
    width: '100%',
  },
  modalContainer: {
    backgroundColor: theme.background.bg,
    borderRadius: 16,
    padding: 24,
    width: rt.screen.width - 48,
  },
  modalSubtitle: {
    color: theme.text.brownGrey,
    marginTop: 8,
    textAlign: 'center',
  },
  modalTitle: {
    textAlign: 'center',
  },
  subtitle: {
    color: theme.text.brownGrey,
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
}));

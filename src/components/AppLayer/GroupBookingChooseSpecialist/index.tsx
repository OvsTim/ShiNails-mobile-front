import {FC, useEffect, useRef} from 'react';
import {FlatList, View} from 'react-native';
import {Specialist} from 'api/types';
import useGroupBookingChooseSpecialistController from 'AppLayer/GroupBookingChooseSpecialist/controller.tsx';
import GroupBookingSpecialistCard from 'AppLayer/GroupBookingChooseSpecialist/GroupBookingSpecialistCard.tsx';
import {Button, DialogView, Text} from 'common/components';
import {ProgressDark} from 'common/components/Progress.tsx';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';

const GroupBookingChooseSpecialist: FC = () => {
  const controller = useGroupBookingChooseSpecialistController();
  const {t} = useTranslation(['groupBooking']);
  const flatListRef = useRef<FlatList<Specialist>>(null);

  useEffect(() => {
    if (
      controller.warningModalVisible &&
      controller.firstMissingDateIndex >= 0
    ) {
      flatListRef.current?.scrollToIndex({
        animated: true,
        index: controller.firstMissingDateIndex,
        viewPosition: 0,
      });
    }
  }, [controller.warningModalVisible, controller.firstMissingDateIndex]);

  const renderEmpty = () => (
    <View style={styles.loader}>
      <ProgressDark />
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        data={controller.list}
        keyExtractor={item => String(item.id)}
        renderItem={({item}) => (
          <GroupBookingSpecialistCard
            getSlotForSpecialist={controller.getSlotForSpecialist}
            specialist={item}
            toggleSpecialist={controller.toggleSpecialist}
          />
        )}
      />
      {controller.isContinueVisible ? (
        <Button
          loading={controller.loadingContinue}
          onPress={controller.onContinuePressed}
          text={t('groupBooking:continue')}
          style={styles.continueBtn}
        />
      ) : null}
      <DialogView
        isVisible={controller.modalVisible}
        modalStyle={{}}
        onBackButtonPress={controller.onDismissModal}
        onBackdropPress={controller.onDismissModal}
        onSwipeComplete={controller.onDismissModal}
        onModalHide={controller.onDismissModal}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle} font="I20" color="green">
            {t('groupBooking:alreadySelectedAllMasters')}
          </Text>
          <Button
            onPress={controller.onDismissModal}
            style={styles.modalButton}
            text={t('groupBooking:gotIt')}
          />
        </View>
      </DialogView>
      <DialogView
        isVisible={controller.warningModalVisible}
        modalStyle={{}}
        onBackButtonPress={controller.onDismissWarningModal}
        onBackdropPress={controller.onDismissWarningModal}
        onSwipeComplete={controller.onDismissWarningModal}
        onModalHide={controller.onDismissWarningModal}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle} font="I20" color="green">
            {t('groupBooking:missingTimeWarningTitle')}
          </Text>
          <Text style={styles.modalSubtitle} font="I14">
            {t('groupBooking:missingTimeWarningSubtitle')}
          </Text>
          <Button
            onPress={controller.onDismissWarningModal}
            style={styles.modalButton}
            text={t('groupBooking:gotIt')}
          />
        </View>
      </DialogView>
    </View>
  );
};

export default GroupBookingChooseSpecialist;

const styles = StyleSheet.create((theme, rt) => ({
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
  headerSubtitle: {
    color: theme.text.brownGrey,
  },
  headerTitle: {
    color: theme.text.green,
  },
  listContent: {
    paddingBottom: rt.insets.bottom + 100,
  },
  loader: {
    alignItems: 'center',
    height: 200,
    justifyContent: 'center',
    width: '100%',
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
}));

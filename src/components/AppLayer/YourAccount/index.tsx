import {FC, useEffect, useState} from 'react';
import {View} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {selectUserPersonal} from 'appRedux/selectors/profile';
import {
  authChangePasswordRequest,
  patchUserProfilePersonalRequest,
} from 'appRedux/thunks';
import {Button, Text, TextInput} from 'common/components';
import {RootStackParamList} from 'navigation/Navigator';
import {useTranslation} from 'react-i18next';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {StyleSheet} from 'react-native-unistyles';
import {AppError} from 'utils/handler.tsx';

type Props = StaticScreenProps<RootStackParamList['YourAccount']>;

const YourAccount: FC<Props> = () => {
  const {t} = useTranslation(['yourAccount']);
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUserPersonal);

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user.phone ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [reEnterPassword, setReEnterPassword] = useState('');
  const [errorAccount, setErrorAccount] = useState('');
  const [errorPassword, setErrorPassword] = useState('');
  const [loadingAccount, setLoadingAccount] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);

  const navigation = useNavigation();

  const onSavePersonalInfo = () => {
    if (loadingAccount) return;

    setLoadingAccount(true);

    dispatch(patchUserProfilePersonalRequest({email, name, phone}))
      .then(unwrapResult)
      .then(_ => {
        navigation.goBack();
      })
      .catch((er: AppError) => {
        setErrorAccount(er.message);
      })
      .finally(() => setLoadingAccount(false));
  };

  const onUpdatePassword = () => {
    if (loadingPassword) return;

    if (newPassword !== reEnterPassword) {
      setErrorPassword(t('passwordDontMatch'));
      return;
    }

    if (
      newPassword.length < 6 ||
      reEnterPassword.length < 6 ||
      currentPassword.length < 6
    ) {
      setErrorPassword(t('yourAccount:passwordLength'));
      return;
    }

    setLoadingPassword(true);
    dispatch(
      authChangePasswordRequest({newPassword, oldPassword: currentPassword}),
    )
      .then(unwrapResult)
      .then(_ => {
        navigation.goBack();
      })
      .catch((er: AppError) => {
        setErrorPassword(er.message);
      })
      .finally(() => {
        setLoadingPassword(false);
      });
  };

  const personalInfoInputs = [
    {
      key: 'name',
      onChangeText: setName,
      placeholder: t('yourAccount:namePlaceholder'),
      value: name,
    },
    {
      autoCapitalize: 'none' as const,
      key: 'email',
      keyboardType: 'email-address' as const,
      onChangeText: setEmail,
      placeholder: t('yourAccount:emailPlaceholder'),
      value: email,
    },
    {
      key: 'phone',
      keyboardType: 'phone-pad' as const,
      onChangeText: setPhone,
      placeholder: t('yourAccount:phonePlaceholder'),
      value: phone,
    },
  ];

  const passwordInputs = [
    {
      key: 'current',
      onChangeText: setCurrentPassword,
      placeholder: t('yourAccount:currentPasswordPlaceholder'),
      value: currentPassword,
    },
    {
      key: 'new',
      onChangeText: setNewPassword,
      placeholder: t('yourAccount:newPasswordPlaceholder'),
      value: newPassword,
    },
    {
      key: 'reEnter',
      onChangeText: setReEnterPassword,
      placeholder: t('yourAccount:reEnterPasswordPlaceholder'),
      value: reEnterPassword,
    },
  ];

  useEffect(() => {
    setErrorAccount('');
  }, [name, email, phone]);

  useEffect(() => {
    setErrorPassword('');
  }, [currentPassword, newPassword, reEnterPassword]);
  return (
    <View style={styles.root}>
      <KeyboardAwareScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        enableOnAndroid
        extraScrollHeight={20}
        enableAutomaticScroll>
        <View style={styles.card}>
          <Text font={'I14Semibold'} style={styles.cardTitle}>
            {t('yourAccount:personalInformation')}
          </Text>
          <View style={styles.inputs}>
            {personalInfoInputs.map(input => (
              <TextInput
                key={input.key}
                type="textBrown"
                value={input.value}
                onChangeText={input.onChangeText}
                placeholder={input.placeholder}
                keyboardType={input.keyboardType}
                autoCapitalize={input.autoCapitalize}
                containerStyle={styles.input}
              />
            ))}
          </View>
          {errorAccount ? (
            <Text font={'I14Semibold'} color={'red'} style={styles.errorTxt}>
              {errorAccount}
            </Text>
          ) : null}
          <Button
            loading={loadingAccount}
            variant="outline"
            text={t('yourAccount:save')}
            onPress={onSavePersonalInfo}
            style={styles.cardButton}
          />
        </View>
        {user?.id &&
        (user.authProvider === 'email' || user.authProvider === 'phone') ? (
          <View style={styles.card}>
            <Text font={'I14Semibold'} style={styles.cardTitle}>
              {t('yourAccount:changePassword')}
            </Text>
            <View style={styles.inputs}>
              {passwordInputs.map(input => (
                <TextInput
                  key={input.key}
                  type="passwordBrown"
                  value={input.value}
                  onChangeText={input.onChangeText}
                  placeholder={input.placeholder}
                  containerStyle={styles.input}
                />
              ))}
            </View>
            {errorPassword ? (
              <Text font={'I14Semibold'} color={'red'} style={styles.errorTxt}>
                {errorPassword}
              </Text>
            ) : null}
            <Button
              loading={loadingPassword}
              variant="outline"
              text={t('yourAccount:updatePassword')}
              onPress={onUpdatePassword}
              style={styles.cardButton}
            />
          </View>
        ) : null}
      </KeyboardAwareScrollView>
    </View>
  );
};

export default YourAccount;

const styles = StyleSheet.create((theme, rt) => ({
  card: {
    alignSelf: 'stretch',
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 12,
    marginBottom: 12,
    padding: 16,
  },
  cardButton: {
    alignSelf: 'stretch',
  },
  cardTitle: {
    color: theme.text.black,
  },
  content: {
    flexGrow: 1,
    paddingBottom: 100 + rt.insets.bottom,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  errorTxt: {
    textAlign: 'center',
  },
  input: {
    backgroundColor: theme.background.bg,
  },
  inputs: {
    gap: 10,
  },
  root: {
    backgroundColor: theme.background.bg,
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
}));

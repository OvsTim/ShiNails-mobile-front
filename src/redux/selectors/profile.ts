import type {RootState} from 'appRedux';

const selectUser = (state: RootState) => state.data.user;
const selectUserAddresses = (state: RootState) => state.data.addresses ?? [];
const selectUserPayments = (state: RootState) => state.data.payments ?? [];
const selectUserNotifications = (state: RootState) =>
  state.data.notifications ?? [];
const selectUserOrderHistory = (state: RootState) => state.data.orderHistory ?? [];

const selectUserPersonal = (state: RootState) => ({
  authProvider: selectUser(state)?.authProvider,
  email: selectUser(state)?.email ?? null,
  id: selectUser(state)?.id,
  name: selectUser(state)?.name ?? '',
  phone: selectUser(state)?.phoneNumber ?? null,
});

const selectUserNotificationSettings = (state: RootState) => ({
  orders: Boolean(selectUser(state)?.notifyOrders),
  promos: Boolean(selectUser(state)?.notifyPromos),
  reminders: Boolean(selectUser(state)?.notifyReminders),
});

export {
  selectUser,
  selectUserAddresses,
  selectUserNotificationSettings,
  selectUserNotifications,
  selectUserOrderHistory,
  selectUserPayments,
  selectUserPersonal,
};

import {axiosApiInstance} from 'api/index.ts';
import {SpecialistResponse} from 'api/types';
import {Asset} from 'react-native-image-picker';

export type BookingAddressBody = {
  lat: number;
  lng: number;
  name?: string | null;
};

export type BookingRepeatOrderBody = {
  date: string;
  paymentMethod: OpenApiPaymentMethod;
  address?: BookingAddressBody | null;
  giftcardCode?: string | null;
  savedPaymentMethod?: number | null;
  walletToken?: string | null;
  providerToken?: string | null;
  paymentToken?: string | null;
  applePayToken?: string | null;
  googlePayToken?: Record<string, unknown> | null;
  comment?: string | null;
};

export type OpenApiBookingPair = {serviceId: number; masterId: number};

export type OpenApiPaymentMethod = 'CARD' | 'GOOGLE_PAY' | 'APPLE_PAY';

/** POST /api/v1/booking/services/get-masters — masters qualified for selected services (OR). */
const postBookingServicesGetMasters = (body: {serviceIds: number[]}) =>
  axiosApiInstance.post<SpecialistResponse>(
    'api/v1/booking/services/get-masters',
    body,
  );

/** POST /api/v1/booking/specialists — specialists for selected services at a concrete datetime. */
const postBookingSpecialists = (body: {
  serviceIds: number[];
  appointmentDate: string;
}) => axiosApiInstance.post<SpecialistResponse>('api/v1/booking/specialists', body);

/** POST /api/v1/booking/services/get-masters-near-date — paginated masters with nearest free date. */
const postBookingServicesGetMastersNearDate = (body: {
  serviceIds: number[];
  page?: number;
  limit?: number;
}) =>
  axiosApiInstance.post('api/v1/booking/services/get-masters-near-date', body);

const postBookingMastersServices = (body: {masterIds: number[]}) =>
  axiosApiInstance.post('api/v1/booking/get-masters-services', body);

const getBookingSlots = (params: {
  date: string;
  pairs: OpenApiBookingPair[];
  appointmentId?: number;
}) => {
  const payload: Record<string, unknown> = {
    date: params.date,
    pairs: params.pairs,
  };
  if (params.appointmentId != null) {
    payload.appointmentId = params.appointmentId;
  }

  return axiosApiInstance.post(
    'api/v1/booking/masters/get-time-by-date',
    payload,
  );
};

/** GET /api/v1/booking/master/slots?date=YYYY-MM-DD&masterId=N — available slots for one master, no service pairs needed. */
const getMasterSlots = (params: {date: string; masterId: number}) =>
  axiosApiInstance.get('api/v1/booking/master/slots', {
    params: {date: params.date, masterId: params.masterId},
  });

/** POST /api/v1/booking/pre-order */
const postBookingPreOrder = (body: {
  date: string;
  pairs: OpenApiBookingPair[];
  address: BookingAddressBody;
  giftcardCode?: string | null;
  appointmentId?: number;
}) => {
  const payload: Record<string, unknown> = {
    address: {
      lat: body.address.lat,
      lng: body.address.lng,
      ...(body.address.name != null && body.address.name !== ''
        ? {name: body.address.name}
        : {}),
    },
    date: body.date,
    pairs: body.pairs,
  };
  if (body.giftcardCode != null && body.giftcardCode !== '') {
    payload.giftcardCode = body.giftcardCode;
  }

  if (body.appointmentId != null) {
    payload.appointmentId = body.appointmentId;
  }

  return axiosApiInstance.post('api/v1/booking/pre-order', payload);
};

/** POST /api/v1/booking/order */
const postBookingOrder = (body: {
  date: string;
  pairs: OpenApiBookingPair[];
  address: BookingAddressBody;
  paymentMethod: OpenApiPaymentMethod;
  giftcardCode?: string | null;
  savedPaymentMethod?: number | null;
  walletToken?: string | null;
  appointmentId?: number;
  /** Gateway / legacy fields not always in OpenAPI schema */
  providerToken?: string | null;
  paymentToken?: string | null;
  applePayToken?: string | null;
  googlePayToken?: Record<string, unknown> | null;
  comment?: string | null;
}) => {
  const payload: Record<string, unknown> = {
    address: {
      lat: body.address.lat,
      lng: body.address.lng,
      ...(body.address.name != null && body.address.name !== ''
        ? {name: body.address.name}
        : {}),
    },
    date: body.date,
    pairs: body.pairs,
    paymentMethod: body.paymentMethod,
  };
  if (body.giftcardCode != null && body.giftcardCode !== '') {
    payload.giftcardCode = body.giftcardCode;
  }

  if (body.savedPaymentMethod != null) {
    payload.savedPaymentMethod = body.savedPaymentMethod;
  }

  if (body.walletToken != null && body.walletToken !== '') {
    payload.walletToken = body.walletToken;
  }

  if (body.providerToken != null && body.providerToken !== '') {
    payload.providerToken = body.providerToken;
  }

  if (body.paymentToken != null && body.paymentToken !== '') {
    payload.paymentToken = body.paymentToken;
  }

  if (body.applePayToken != null && body.applePayToken !== '') {
    payload.applePayToken = body.applePayToken;
  }

  if (body.googlePayToken != null) {
    payload.googlePayToken = body.googlePayToken;
  }

  if (body.comment != null && body.comment !== '') {
    payload.comment = body.comment;
  }

  if (body.appointmentId != null) {
    payload.appointmentId = body.appointmentId;
  }

  return axiosApiInstance.post('api/v1/booking/order', payload);
};

/** POST /api/v1/booking/gift/use — bind gift card before checkout. */
const postBookingGiftUse = (body: {giftCode: string; serviceIds: number[]}) =>
  axiosApiInstance.post('api/v1/booking/gift/use', {
    giftCode: body.giftCode,
    serviceIds: body.serviceIds,
  });

const postBookingConfirm = (data: {
  specialistIds: number[];
  appointmentDates: string[];
  serviceIds: number[];
  address: string;
  comment: string;
  locationCoords: {
    lat: number;
    lng: number;
  };
  giftCardCode?: string;
  paymentMethod?: OpenApiPaymentMethod;
  walletToken?: string;
  paymentToken?: string;
  providerToken?: string;
  paymentMethodType?: string;
  applePayToken?: string;
  googlePayToken?: Record<string, unknown>;
  /** Index from `/api/v1/user/profile/payment-methods` */
  savedPaymentMethodId?: number | null;
}) => {
  const selection = buildPairsFromLegacyArrays(
    data.serviceIds,
    data.specialistIds,
    data.appointmentDates,
  );
  if (selection == null) {
    throw new Error(
      'postBookingConfirm: invalid service/specialist/date alignment',
    );
  }

  const {date, pairs} = selection;
  const paymentParts = mapLegacyPaymentToOpenApi({
    applePayToken: data.applePayToken,
    googlePayToken: data.googlePayToken,
    paymentMethod: data.paymentMethod,
    paymentMethodType: data.paymentMethodType,
    paymentToken: data.paymentToken,
    providerToken: data.providerToken,
    savedPaymentMethodId: data.savedPaymentMethodId,
    walletToken: data.walletToken,
  });
  return postBookingOrder({
    date,
    pairs,
    address: {
      lat: data.locationCoords.lat,
      lng: data.locationCoords.lng,
      name: data.address,
    },
    applePayToken: data.applePayToken,
    comment: data.comment,
    giftcardCode: data.giftCardCode,
    googlePayToken: data.googlePayToken,
    paymentMethod: paymentParts.paymentMethod,
    paymentToken: data.paymentToken,
    providerToken: data.providerToken,
    savedPaymentMethod: paymentParts.savedPaymentMethod,
    walletToken: data.walletToken,
  });
};

const buildPairsFromLegacyArrays = (
  serviceIds: number[],
  specialistIds: number[],
  appointmentDates: string[],
): {date: string; pairs: OpenApiBookingPair[]} | null => {
  if (serviceIds.length === 0) {
    return null;
  }

  let specIds = specialistIds;
  if (specIds.length === 1 && serviceIds.length > 1) {
    specIds = serviceIds.map(() => specIds[0]!);
  }

  if (
    specIds.length !== serviceIds.length ||
    appointmentDates.length !== serviceIds.length
  ) {
    return null;
  }

  const pairs: OpenApiBookingPair[] = serviceIds.map((serviceId, i) => ({
    serviceId,
    masterId: Number(specIds[i]),
  }));
  if (pairs.some(p => !Number.isFinite(p.masterId))) {
    return null;
  }

  let datesList = appointmentDates;
  if (datesList.length === 1 && serviceIds.length > 1) {
    datesList = serviceIds.map(() => datesList[0]!);
  }

  const dates = datesList.map(d => d.trim()).filter(Boolean);
  if (dates.length !== datesList.length) {
    return null;
  }

  const first = dates[0]!;
  if (!dates.every(d => d === first)) {
    return null;
  }

  return {pairs, date: first};
};

const mapLegacyPaymentToOpenApi = (params: {
  paymentMethod?: OpenApiPaymentMethod;
  walletToken?: string;
  paymentMethodType?: string;
  paymentToken?: string;
  providerToken?: string;
  applePayToken?: string;
  googlePayToken?: Record<string, unknown>;
  savedPaymentMethodId?: number | null;
}): {
  paymentMethod: OpenApiPaymentMethod;
  savedPaymentMethod?: number | null;
} => {
  if (params.paymentMethod != null) {
    return {
      paymentMethod: params.paymentMethod,
      ...(params.paymentMethod === 'CARD'
        ? {
            savedPaymentMethod:
              params.savedPaymentMethodId != null &&
              Number.isFinite(params.savedPaymentMethodId)
                ? params.savedPaymentMethodId
                : null,
          }
        : {}),
    };
  }

  const t = (params.paymentMethodType ?? '').toLowerCase();
  const hasWalletToken =
    params.walletToken != null && params.walletToken.trim() !== '';
  if (hasWalletToken && (t === 'applepay' || t === 'apple_pay')) {
    return {paymentMethod: 'APPLE_PAY'};
  }

  if (hasWalletToken && (t === 'googlepay' || t === 'google_pay')) {
    return {paymentMethod: 'GOOGLE_PAY'};
  }

  if (params.applePayToken != null && params.applePayToken !== '') {
    return {paymentMethod: 'APPLE_PAY'};
  }

  if (params.googlePayToken != null) {
    return {paymentMethod: 'GOOGLE_PAY'};
  }

  if (t === 'applepay' || t === 'apple_pay') {
    return {paymentMethod: 'APPLE_PAY'};
  }

  if (t === 'googlepay' || t === 'google_pay') {
    return {paymentMethod: 'GOOGLE_PAY'};
  }

  return {
    paymentMethod: 'CARD',
    savedPaymentMethod:
      params.savedPaymentMethodId != null &&
      Number.isFinite(params.savedPaymentMethodId)
        ? params.savedPaymentMethodId
        : null,
  };
};

const postBookingCancel = (id: number) =>
  axiosApiInstance.delete(`api/v1/booking/${id}/cancel`);

/** GET /api/v1/booking/edit/get-details/{bookingId} */
const getBookingEditDetails = (bookingId: number) =>
  axiosApiInstance.get(`api/v1/booking/edit/get-details/${bookingId}`);

/** GET /api/v1/booking/repeat/get-details/{bookingId} */
const getBookingRepeatDetails = (bookingId: number) =>
  axiosApiInstance.get(`api/v1/booking/repeat/get-details/${bookingId}`);

/** POST /api/v1/booking/edit/prepare-ticket/{bookingId} */
const postBookingEditPrepareTicket = (
  bookingId: number,
  body: {
    date: string;
    pairs?: OpenApiBookingPair[];
    service_elements?: OpenApiBookingPair[];
  },
) => {
  const payload: Record<string, unknown> = {
    date: body.date,
  };
  if (body.pairs != null) {
    payload.pairs = body.pairs;
  }

  if (body.service_elements != null) {
    payload.service_elements = body.service_elements;
  }

  return axiosApiInstance.post(
    `api/v1/booking/edit/prepare-ticket/${bookingId}`,
    payload,
  );
};

/** POST /api/v1/booking/edit/re-order/{bookingId} */
const postBookingEditReOrder = (
  bookingId: number,
  body: {
    date: string;
    pairs: OpenApiBookingPair[];
    paymentMethod: OpenApiPaymentMethod;
    address?: BookingAddressBody | null;
    giftcardCode?: string | null;
    savedPaymentMethod?: number | null;
    walletToken?: string | null;
    providerToken?: string | null;
    paymentToken?: string | null;
    service_elements?: OpenApiBookingPair[];
    comment?: string | null;
  },
) => {
  const payload: Record<string, unknown> = {
    date: body.date,
    pairs: body.pairs,
    paymentMethod: body.paymentMethod,
  };
  if (body.address != null) {
    payload.address = {
      lat: body.address.lat,
      lng: body.address.lng,
      ...(body.address.name != null && body.address.name !== ''
        ? {name: body.address.name}
        : {}),
    };
  }

  if (body.service_elements != null) {
    payload.service_elements = body.service_elements;
  }

  if (body.giftcardCode != null && body.giftcardCode !== '') {
    payload.giftcardCode = body.giftcardCode;
  }

  if (body.savedPaymentMethod != null) {
    payload.savedPaymentMethod = body.savedPaymentMethod;
  }

  if (body.walletToken != null && body.walletToken !== '') {
    payload.walletToken = body.walletToken;
  }

  if (body.providerToken != null && body.providerToken !== '') {
    payload.providerToken = body.providerToken;
  }

  if (body.paymentToken != null && body.paymentToken !== '') {
    payload.paymentToken = body.paymentToken;
  }

  if (body.comment != null && body.comment !== '') {
    payload.comment = body.comment;
  }

  return axiosApiInstance.post(
    `api/v1/booking/edit/re-order/${bookingId}`,
    payload,
  );
};

/** POST /api/v1/booking/repeat/{bookingId} */
const postBookingRepeat = (bookingId: number, body: BookingRepeatOrderBody) => {
  const payload: Record<string, unknown> = {
    date: body.date,
    paymentMethod: body.paymentMethod,
  };
  if (body.address != null) {
    payload.address = {
      lat: body.address.lat,
      lng: body.address.lng,
      ...(body.address.name != null && body.address.name !== ''
        ? {name: body.address.name}
        : {}),
    };
  }

  if (body.giftcardCode != null && body.giftcardCode !== '') {
    payload.giftcardCode = body.giftcardCode;
  }

  if (body.savedPaymentMethod != null) {
    payload.savedPaymentMethod = body.savedPaymentMethod;
  }

  if (body.walletToken != null && body.walletToken !== '') {
    payload.walletToken = body.walletToken;
  }

  if (body.providerToken != null && body.providerToken !== '') {
    payload.providerToken = body.providerToken;
  }

  if (body.paymentToken != null && body.paymentToken !== '') {
    payload.paymentToken = body.paymentToken;
  }

  if (body.applePayToken != null && body.applePayToken !== '') {
    payload.applePayToken = body.applePayToken;
  }

  if (body.googlePayToken != null) {
    payload.googlePayToken = body.googlePayToken;
  }

  if (body.comment != null && body.comment !== '') {
    payload.comment = body.comment;
  }

  return axiosApiInstance.post(`api/v1/booking/repeat/${bookingId}`, payload);
};

const postBookingEdit = (
  id: number,
  data: {
    specialistIds?: number[];
    appointmentDates?: string[];
    serviceIds?: number[];
    address?: string;
    comment?: string;
    paymentToken?: string;
    providerToken?: string;
    walletToken?: string;
    /** lat/lng when `address` is a label string */
    locationCoords?: {lat: number; lng: number};
    giftCardCode?: string;
    savedPaymentMethodId?: number | null;
    paymentMethod?: OpenApiPaymentMethod;
    paymentMethodType?: string;
  },
) => {
  const serviceIds = data.serviceIds ?? [];
  const specialistIds = data.specialistIds ?? [];
  const appointmentDates = data.appointmentDates ?? [];
  const built = buildPairsFromLegacyArrays(
    serviceIds,
    specialistIds,
    appointmentDates,
  );
  if (built == null) {
    throw new Error(
      'postBookingEdit: invalid service/specialist/date alignment',
    );
  }

  const paymentParts = mapLegacyPaymentToOpenApi({
    paymentMethod: data.paymentMethod,
    paymentMethodType: data.paymentMethodType,
    paymentToken: data.paymentToken,
    providerToken: data.providerToken,
    savedPaymentMethodId: data.savedPaymentMethodId,
    walletToken: data.walletToken,
  });
  const lat = data.locationCoords?.lat ?? 0;
  const lng = data.locationCoords?.lng ?? 0;
  return postBookingEditReOrder(id, {
    address:
      data.address != null || data.locationCoords != null
        ? {lat, lng, name: data.address}
        : null,
    comment: data.comment,
    date: built.date,
    giftcardCode: data.giftCardCode,
    pairs: built.pairs,
    paymentMethod: paymentParts.paymentMethod,
    paymentToken: data.paymentToken,
    providerToken: data.providerToken,
    savedPaymentMethod: paymentParts.savedPaymentMethod ?? undefined,
    walletToken: data.walletToken,
  });
};

const getPaymentStatus = (invoiceId: number | string) =>
  axiosApiInstance.get(`api/v1/payments/checkStatus/${invoiceId}`);

const postReviewCreate = (data: {
  bookingId: number;
  mark: number;
  text: string;
  willRecomend: boolean;
  assets?: Asset[];
}) => {
  const {assets, bookingId, mark, text, willRecomend} = data;
  if (assets != null && assets.length > 0) {
    const formData = new FormData();
    formData.append('bookingId', String(bookingId));
    formData.append('mark', String(mark));
    formData.append('text', text);
    formData.append('willRecomend', willRecomend ? 'true' : 'false');
    for (const asset of assets) {
      formData.append('file', {
        name: asset.fileName ?? 'image.jpg',
        type: asset.type ?? 'image/jpeg',
        uri: asset.uri,
      });
    }

    return axiosApiInstance.post('api/v1/reviews/create', formData, {
      headers: {'Content-Type': 'multipart/form-data'},
    });
  }

  return axiosApiInstance.post('api/v1/reviews/create', {
    bookingId,
    mark,
    text,
    willRecomend,
  });
};

const postBookingValidate = (data: {
  appointmentDate?: string;
  appointmentDates?: string[];
  serviceIds: number[];
  specialistIds?: number[];
  giftCardCode?: string;
  appointmentId?: number;
  address: BookingAddressBody;
}) => {
  const built = buildPairsFromLegacyPayload(data);
  if (built == null) {
    throw new Error('postBookingValidate: could not build pairs/date');
  }

  return postBookingPreOrder({
    address: data.address,
    appointmentId: data.appointmentId,
    date: built.date,
    giftcardCode: data.giftCardCode ?? null,
    pairs: built.pairs,
  });
};

export type PostBookingValidateBody = Parameters<typeof postBookingValidate>[0];

const buildPairsFromLegacyPayload = (data: {
  appointmentDate?: string;
  appointmentDates?: string[];
  serviceIds: number[];
  specialistIds?: number[];
}): {date: string; pairs: OpenApiBookingPair[]} | null => {
  const serviceIds = data.serviceIds;
  let specialistIds = data.specialistIds;
  if (!specialistIds || specialistIds.length === 0) {
    return null;
  }

  /** Thunk may send one id when every row uses the same master (legacy dedupe). */
  if (specialistIds.length === 1 && serviceIds.length > 1) {
    specialistIds = serviceIds.map(() => specialistIds![0]!);
  }

  if (serviceIds.length !== specialistIds.length) {
    return null;
  }

  const pairs: OpenApiBookingPair[] = serviceIds.map((serviceId, i) => ({
    serviceId,
    masterId: Number(specialistIds[i]),
  }));
  if (pairs.some(p => !Number.isFinite(p.masterId))) {
    return null;
  }

  if (data.appointmentDates != null && data.appointmentDates.length > 0) {
    let datesList = data.appointmentDates;
    if (datesList.length === 1 && serviceIds.length > 1) {
      datesList = serviceIds.map(() => datesList[0]!);
    }

    if (datesList.length !== serviceIds.length) {
      return null;
    }

    const dates = datesList.map(d => d.trim()).filter(Boolean);
    if (dates.length !== datesList.length) {
      return null;
    }

    const first = dates[0]!;
    if (!dates.every(d => d === first)) {
      return null;
    }

    return {pairs, date: first};
  }

  if (data.appointmentDate != null && data.appointmentDate.trim() !== '') {
    const d = data.appointmentDate.trim();
    return {pairs, date: d};
  }

  return null;
};

const getBookingArea = () => axiosApiInstance.get('api/v1/booking/areas');

/** POST /api/v1/booking/order-group — standalone group booking request. */
const postBookingGroup = (data: {
  name: string;
  email: string;
  phoneNumber: string;
  numberOfPeople: number;
  address: string;
  comment?: string;
  locationCoords?: {
    lat: number;
    lng: number;
  };
}) => {
  const payload: Record<string, unknown> = {
    address: data.address,
    email: data.email.trim(),
    name: data.name,
    numberOfPeople: data.numberOfPeople,
    phoneNumber: data.phoneNumber,
  };
  if (data.comment != null && data.comment.trim() !== '') {
    payload.comment = data.comment.trim();
  }

  if (data.locationCoords != null) {
    payload.locationCoords = {
      lat: data.locationCoords.lat,
      lng: data.locationCoords.lng,
    };
  }

  return axiosApiInstance.post('api/v1/booking/order-group', payload);
};

export {
  buildPairsFromLegacyArrays,
  buildPairsFromLegacyPayload,
  getBookingArea,
  getBookingEditDetails,
  getBookingRepeatDetails,
  getBookingSlots,
  getPaymentStatus,
  mapLegacyPaymentToOpenApi,
  postBookingCancel,
  postBookingConfirm,
  postBookingEdit,
  postBookingEditPrepareTicket,
  postBookingEditReOrder,
  postBookingGiftUse,
  postBookingGroup,
  postBookingMastersServices,
  postBookingOrder,
  postBookingPreOrder,
  postBookingRepeat,
  getMasterSlots,
  postBookingServicesGetMasters,
  postBookingSpecialists,
  postBookingServicesGetMastersNearDate,
  postBookingValidate,
  postReviewCreate,
};

import {axiosApiInstance} from 'api/index.ts';
import {SpecialistResponse} from 'api/types';

export type OpenApiBookingPair = {serviceId: number; masterId: number};

export type BookingAddressBody = {
  lat: number;
  lng: number;
  name?: string | null;
};

export type OpenApiPaymentMethod = 'CARD' | 'GOOGLE_PAY' | 'APPLE_PAY';

const postBookingSpecialists = (params?: {
  serviceIds?: number[];
  appointmentDate?: string;
  appointmentId?: number;
}) =>
  axiosApiInstance.post<SpecialistResponse>('api/v1/booking/specialists', {
    appointmentDate: params?.appointmentDate,
    serviceIds: params?.serviceIds ?? [],
  });

const getBookingSlots = (params: {
  date: string;
  totalDuration?: number;
  specialistId?: number;
  serviceIds?: number[];
  appointmentId?: number;
}) => {
  const {date, totalDuration, specialistId, serviceIds, appointmentId} = params;
  const query: Record<string, string | number | number[] | undefined> = {
    date,
  };
  if (totalDuration != null) query.totalDuration = totalDuration;
  if (specialistId != null) query.masterId = specialistId;
  if (serviceIds != null) query.serviceIds = serviceIds;
  if (appointmentId != null) query.appointmentId = appointmentId;
  return axiosApiInstance.get('api/v1/booking/master/slots', {
    params: query,
  });
};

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
    throw new Error('postBookingConfirm: invalid service/specialist/date alignment');
  }
  const {date, pairs} = selection;
  const paymentParts = mapLegacyPaymentToOpenApi({
    applePayToken: data.applePayToken,
    googlePayToken: data.googlePayToken,
    paymentMethodType: data.paymentMethodType,
    paymentToken: data.paymentToken,
    providerToken: data.providerToken,
    savedPaymentMethodId: data.savedPaymentMethodId,
  });
  return postBookingOrder({
    address: {
      lat: data.locationCoords.lat,
      lng: data.locationCoords.lng,
      name: data.address,
    },
    applePayToken: data.applePayToken,
    comment: data.comment,
    date,
    giftcardCode: data.giftCardCode,
    googlePayToken: data.googlePayToken,
    pairs,
    paymentToken: data.paymentToken,
    providerToken: data.providerToken,
    savedPaymentMethod: paymentParts.savedPaymentMethod,
    paymentMethod: paymentParts.paymentMethod,
  });
};

function buildPairsFromLegacyArrays(
  serviceIds: number[],
  specialistIds: number[],
  appointmentDates: string[],
): {date: string; pairs: OpenApiBookingPair[]} | null {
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
    masterId: Number(specIds[i]),
    serviceId,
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
  return {date: first, pairs};
}

function mapLegacyPaymentToOpenApi(params: {
  paymentMethodType?: string;
  paymentToken?: string;
  providerToken?: string;
  applePayToken?: string;
  googlePayToken?: Record<string, unknown>;
  savedPaymentMethodId?: number | null;
}): {paymentMethod: OpenApiPaymentMethod; savedPaymentMethod?: number | null} {
  const t = (params.paymentMethodType ?? '').toLowerCase();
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
}

const postBookingCancel = (id: number) =>
  axiosApiInstance.delete(`api/v1/booking/${id}/cancel`);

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
    /** lat/lng when `address` is a label string */
    locationCoords?: {lat: number; lng: number};
    giftCardCode?: string;
    savedPaymentMethodId?: number | null;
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
    throw new Error('postBookingEdit: invalid service/specialist/date alignment');
  }
  const paymentParts = mapLegacyPaymentToOpenApi({
    paymentMethodType: data.paymentMethodType,
    paymentToken: data.paymentToken,
    providerToken: data.providerToken,
    savedPaymentMethodId: data.savedPaymentMethodId,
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
    providerToken: data.providerToken,
    paymentToken: data.paymentToken,
    savedPaymentMethod: paymentParts.savedPaymentMethod ?? undefined,
  });
};

const postReviewCreate = (data: {
  appointmentId?: number;
  specialistId?: number;
  serviceId?: number;
  rating: number;
  comment: string;
  images: string[];
  isRecommended?: boolean;
}) => {
  const body: Record<string, unknown> = {
    comment: data.comment,
    images: data.images,
    rating: data.rating,
  };
  if (data.appointmentId != null) body.appointmentId = data.appointmentId;
  if (data.specialistId != null) body.specialistId = data.specialistId;
  if (data.serviceId != null) body.serviceId = data.serviceId;
  if (data.isRecommended != null) body.isRecommended = data.isRecommended;
  return axiosApiInstance.post(`reviews/create/`, body);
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

function buildPairsFromLegacyPayload(data: {
  appointmentDate?: string;
  appointmentDates?: string[];
  serviceIds: number[];
  specialistIds?: number[];
}): {date: string; pairs: OpenApiBookingPair[]} | null {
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
    masterId: Number(specialistIds[i]),
    serviceId,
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
    return {date: first, pairs};
  }

  if (data.appointmentDate != null && data.appointmentDate.trim() !== '') {
    const d = data.appointmentDate.trim();
    return {date: d, pairs};
  }

  return null;
}

const getBookingArea = () => axiosApiInstance.get('api/v1/booking/areas');

const postBookingGroup = (data: {
  name: string;
  phoneNumber: string;
  numberOfPeople: number;
  comment: string;
  address: string;
  locationCoords: {
    lat: number;
    lng: number;
  };
}) => axiosApiInstance.post('booking/group', data);

export {
  buildPairsFromLegacyArrays,
  buildPairsFromLegacyPayload,
  getBookingArea,
  getBookingSlots,
  mapLegacyPaymentToOpenApi,
  postBookingCancel,
  postBookingConfirm,
  postBookingEdit,
  postBookingEditReOrder,
  postBookingGiftUse,
  postBookingGroup,
  postBookingOrder,
  postBookingPreOrder,
  postBookingSpecialists,
  postBookingValidate,
  postReviewCreate,
};

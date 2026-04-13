import {axiosApiInstance} from 'api/index.ts';
import {SpecialistResponse} from 'api/types';

const postBookingSpecialists = (params?: {
  serviceIds?: number[];
  appointmentDate?: string;
  appointmentId?: number;
  categoryId?: number;
}) =>
  axiosApiInstance.post<SpecialistResponse>(
    'api/v1/booking/specialists',
    {
      appointmentDate: params?.appointmentDate,
      serviceIds: params?.serviceIds ?? [],
    },
  );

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
  if (specialistId != null) query.master = specialistId;
  if (serviceIds != null) query.serviceIds = serviceIds;
  if (appointmentId != null) query.appointmentId = appointmentId;
  return axiosApiInstance.get('api/v1/master/get-slots-by-date', {params: query});
};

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
}) =>
  axiosApiInstance.post('booking/confirm', {
    address: data.address,
    appointmentDate: data.appointmentDates,
    comment: data.comment,
    locationCoords: data.locationCoords,
    serviceIds: data.serviceIds,
    specialistIds: data.specialistIds,
    ...(data.giftCardCode != null && {giftCardCode: data.giftCardCode}),
    ...(data.paymentToken != null && {paymentToken: data.paymentToken}),
    ...(data.providerToken != null && {
      providerToken: data.providerToken,
    }),
    ...(data.paymentMethodType != null && {
      paymentMethodType: data.paymentMethodType,
    }),
    ...(data.applePayToken != null && {applePayToken: data.applePayToken}),
    ...(data.googlePayToken != null && {googlePayToken: data.googlePayToken}),
  });

const postBookingCancel = (id: number) =>
  axiosApiInstance.patch(`booking/edit/${id}`, {status: 'cancelled'});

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
  },
) => {
  const {appointmentDates, ...rest} = data;
  const body: Record<string, unknown> = {...rest};
  if (appointmentDates !== undefined) {
    body.appointmentDate = appointmentDates;
  }

  return axiosApiInstance.patch(`booking/edit/${id}`, body);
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
}) => {
  const body: Record<string, unknown> = {
    serviceIds: data.serviceIds,
  };
  if (data.appointmentDates != null && data.appointmentDates.length > 0) {
    body.appointmentDate = data.appointmentDates;
  } else if (data.appointmentDate != null) {
    body.appointmentDate = data.appointmentDate;
  }

  if (data.specialistIds != null) body.specialistIds = data.specialistIds;
  if (data.giftCardCode != null) body.giftCardCode = data.giftCardCode;
  if (data.appointmentId != null) body.appointmentId = data.appointmentId;
  return axiosApiInstance.post<SpecialistResponse>('booking/validate', body);
};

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
  getBookingArea,
  getBookingSlots,
  postBookingCancel,
  postBookingConfirm,
  postBookingEdit,
  postBookingGroup,
  postBookingSpecialists,
  postBookingValidate,
  postReviewCreate,
};

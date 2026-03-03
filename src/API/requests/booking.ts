import {axiosApiInstance} from 'api/index.ts';
import {SpecialistResponse} from 'api/types';

const postBookingSpecialists = (serviceIds: number[]) =>
  axiosApiInstance.post<SpecialistResponse>('booking/specialists', {
    serviceIds,
  });

const getBookingSlots = (
  date: string,
  totalDuration: number,
  specialistId?: number,
) =>
  axiosApiInstance.get('booking/slots', {
    params: specialistId
      ? {
          date,
          specialistId,
          totalDuration,
        }
      : {date, totalDuration},
  });

const postBookingConfirm = (
  specialistId: number,
  appointmentDate: string,
  serviceIds: number[],
  address: string,
  comment: string,
  locationCoords: {
    lat: number;
    lng: number;
  },
) =>
  axiosApiInstance.post('booking/confirm', {
    address,
    appointmentDate,
    comment,
    locationCoords,
    serviceIds,
    specialistId,
  });

const postBookingCancel = (id: number) =>
  axiosApiInstance.patch(`booking/edit/${id}`, {status: 'cancelled'});

const postBookingEdit = (
  id: number,
  data: {
    specialistId?: number;
    appointmentDate?: string;
    serviceIds?: number[];
    address?: string;
    comment?: string;
  },
) => axiosApiInstance.patch(`booking/edit/${id}`, data);

const postReviewCreate = (data: {
  appointmentId: number;
  rating: number;
  comment: string;
  images: string[];
  isRecommended?: boolean;
}) => axiosApiInstance.post(`reviews/create/`, data);

const postBookingValidate = (
  specialistId: number,
  serviceIds: number[],
  appointmentDate: string,
  giftCardCode?: string,
  appointmentId?: number,
) => {
  let data: any = {appointmentDate, serviceIds, specialistId};
  if (giftCardCode) {
    data.giftCardCode = giftCardCode;
  }

  if (appointmentId) {
    data.appointmentId = appointmentId;
  }

  return axiosApiInstance.post<SpecialistResponse>('booking/validate', data);
};

export {
  getBookingSlots,
  postBookingCancel,
  postBookingConfirm,
  postBookingEdit,
  postBookingSpecialists,
  postReviewCreate,
  postBookingValidate,
};

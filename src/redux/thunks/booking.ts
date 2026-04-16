import {createAsyncThunk} from '@reduxjs/toolkit';
import * as API from 'api/requests';
import type {BookingAddressBody} from 'api/requests/booking.ts';
import type {OpenApiBookingPair} from 'api/requests/booking.ts';
import {
  buildPairsFromLegacyPayload,
  postBookingSpecialists,
} from 'api/requests/booking.ts';
import {
  bookingAreasResponseScheme,
  bookingEditDetailsResponseScheme,
  bookingEditPrepareTicketResponseScheme,
  bookingRepeatDetailsResponseScheme,
  bookingMastersServicesEnvelope,
  bookingServicesGetMastersNearDateEnvelope,
  bookingSpecialistsEnvelope,
  bookingValidateResponseScheme,
} from 'api/types';
import type {Service, Specialist} from 'api/types';
import type {RootState} from 'appRedux';
import {Asset} from 'react-native-image-picker';
import {dedupeSpecialistIdsIfSingle} from 'utils/bookingVisitSlots';
import {AppError, handleBaseError} from 'utils/handler.tsx';
import {screenLog} from 'utils/logging';
import {z} from 'zod';

const mapBookingSpecialistsPayload = (
  raw: unknown,
  requestedServiceIds?: number[],
): {
  specialists: Specialist[];
} => {
  const parsed = bookingSpecialistsEnvelope.parse(raw);
  return {
    specialists: parsed.data.map(item => {
      const extra = item as typeof item & {qualifiedServiceIds?: number[]};
      const fromApi =
        item.serviceIds != null && item.serviceIds.length > 0
          ? item.serviceIds
          : extra.qualifiedServiceIds != null &&
            extra.qualifiedServiceIds.length > 0
          ? extra.qualifiedServiceIds
          : requestedServiceIds != null && requestedServiceIds.length > 0
          ? requestedServiceIds
          : undefined;
      return {
        description: '',
        id: item.id,
        name: item.name,
        photoUrl: item.photoUrl ?? '',
        rating: String(item.rating),
        title: item.title,
        ...(fromApi != null && fromApi.length > 0
          ? {qualifiedServiceIds: fromApi}
          : {}),
      };
    }),
  };
};

const slotsEnvelope = z.object({
  data: z.array(z.union([z.number(), z.string()])),
  message: z.string().optional(),
  success: z.boolean(),
});

const numberToSlotLabel = (n: number): string => {
  if (!Number.isFinite(n)) {
    return '00:00';
  }

  if (Number.isInteger(n) && n >= 0 && n < 24) {
    return `${String(n).padStart(2, '0')}:00`;
  }

  const h = Math.floor(n / 60) % 24;
  const m = Math.round(n % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

const normalizeBookingSlotsPayload = (raw: unknown): {slots: string[]} => {
  if (
    raw &&
    typeof raw === 'object' &&
    'slots' in raw &&
    Array.isArray((raw as {slots: unknown}).slots)
  ) {
    const rawSlots = (raw as {slots: unknown[]}).slots;
    return {
      slots: rawSlots.map(v =>
        typeof v === 'string' ? v : numberToSlotLabel(Number(v)),
      ),
    };
  }

  const env = slotsEnvelope.safeParse(raw);
  if (env.success) {
    return {
      slots: env.data.data.map(v =>
        typeof v === 'string' ? v : numberToSlotLabel(v),
      ),
    };
  }

  return {slots: []};
};

/** Riyadh — used only when pre-order runs before the user picked a map point. */
const FALLBACK_PRE_ORDER_ADDRESS: BookingAddressBody = {
  lat: 24.7136,
  lng: 46.6753,
  name: '',
};

const resolvePreOrderAddress = (
  explicit: BookingAddressBody | undefined,
  state: RootState,
): BookingAddressBody => {
  if (explicit != null) {
    return explicit;
  }

  const p = state.data.point;
  if (
    p != null &&
    typeof p.latitude === 'number' &&
    typeof p.longitude === 'number'
  ) {
    return {
      lat: p.latitude,
      lng: p.longitude,
      name: state.data.textAddress ?? '',
    };
  }

  return FALLBACK_PRE_ORDER_ADDRESS;
};

const normalizeBookingOrderResponse = (
  raw: unknown,
): Record<string, unknown> => {
  if (raw == null || typeof raw !== 'object') {
    return {};
  }

  const envelope = raw as {
    data?: Record<string, unknown>;
    message?: string;
    success?: boolean;
  };
  const data = envelope.data ?? {};
  const paymentURL = data.paymentURL ?? data.paymentUrl;
  const redirectUrl =
    typeof paymentURL === 'string' && paymentURL !== ''
      ? paymentURL
      : typeof data.redirectUrl === 'string'
      ? data.redirectUrl
      : undefined;

  return {
    ...data,
    paymentURL,
    redirectUrl,
    appointmentId: data.booking_id ?? data.appointmentId ?? data.bookingId,
    confirmationUrl: data.confirmationUrl,
    internalInvoiceId: data.payment_invoice_id ?? data.internalInvoiceId,
    message: envelope.message,
    payment_invoice_id: data.payment_invoice_id,
    payment_required: data.payment_required,
    payment_status: data.payment_status,
    requires3DS: data.requires3DS,
    success: envelope.success ?? true,
  };
};

const GROUP_BOOKING_MASTERS_NEAR_DATE_PAGE_SIZE = 20;

const mapMastersNearDateResponse = (
  raw: unknown,
  requestedServiceIds: number[],
): {
  nearDateBySpecialistId: Record<number, string>;
  pagination: {
    limit: number;
    page: number;
    total: number;
    totalPages: number;
  };
  specialists: Specialist[];
} => {
  const parsed = bookingServicesGetMastersNearDateEnvelope.parse(raw);
  const {limit, page, total, items} = parsed.data;
  const nearDateBySpecialistId: Record<number, string> = {};
  const specialists: Specialist[] = items.map(item => {
    nearDateBySpecialistId[item.id] = item.nearDate;
    return {
      description: '',
      id: item.id,
      name: item.name,
      photoUrl: item.photo ?? '',
      qualifiedServiceIds:
        requestedServiceIds.length > 0 ? [...requestedServiceIds] : undefined,
      rating: String(item.rating),
      title: item.title ?? '',
    };
  });
  const totalPages = total === 0 ? 1 : Math.max(1, Math.ceil(total / limit));
  return {
    nearDateBySpecialistId,
    specialists,
    pagination: {limit, page, total, totalPages},
  };
};

const getMastersNearDateRequest = createAsyncThunk(
  'booking/getMastersNearDate',
  async (
    params: {
      limit?: number;
      page: number;
      serviceIds: number[];
    },
    {rejectWithValue},
  ) => {
    try {
      const serviceIds = params.serviceIds;
      if (serviceIds.length === 0) {
        const limit = params.limit ?? GROUP_BOOKING_MASTERS_NEAR_DATE_PAGE_SIZE;
        return {
          nearDateBySpecialistId: {} as Record<number, string>,
          pagination: {
            limit,
            page: 1,
            total: 0,
            totalPages: 1,
          },
          specialists: [] as Specialist[],
        };
      }

      const limit = params.limit ?? GROUP_BOOKING_MASTERS_NEAR_DATE_PAGE_SIZE;
      const response = await API.Booking.postBookingServicesGetMastersNearDate({
        limit,
        serviceIds,
        page: params.page,
      });

      return mapMastersNearDateResponse(response.data, serviceIds);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postBookingSpecialistsRequest = createAsyncThunk(
  'booking/postBookingSpecialists',
  async (
    params:
      | {
          serviceIds?: number[];
          /** ISO date-time — required by POST /api/v1/booking/specialists when serviceIds non-empty */
          appointmentDate?: string;
        }
      | undefined,
    {rejectWithValue},
  ) => {
    try {
      const serviceIds = params?.serviceIds ?? [];
      if (serviceIds.length === 0) {
        return {specialists: [] as Specialist[]};
      }

      const appointmentDate = params?.appointmentDate?.trim();
      if (!appointmentDate) {
        return {specialists: [] as Specialist[]};
      }

      const response = await postBookingSpecialists({
        appointmentDate,
        serviceIds,
      });

      return mapBookingSpecialistsPayload(response.data, serviceIds);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const mapBookingMastersServicesPayload = (
  raw: unknown,
): {services: Service[]} => {
  const parsed = bookingMastersServicesEnvelope.parse(raw);
  return {
    services: parsed.data.map(item => ({
      categoryId: undefined,
      description: '',
      duration: item.duration,
      id: item.id,
      imageUrl: item.images?.[0],
      images: item.images,
      isGroup: false,
      name: item.title,
      price: String(item.price),
      rating: String(item.rating),
    })),
  };
};

const postBookingMastersServicesRequest = createAsyncThunk(
  'booking/postBookingMastersServices',
  async (data: {masterIds: number[]}, {rejectWithValue}) => {
    try {
      const response = await API.Booking.postBookingMastersServices(data);
      return mapBookingMastersServicesPayload(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const getBookingSlotsRequest = createAsyncThunk(
  'booking/getBookingSlots',
  async (
    data: {
      date: string;
      pairs: Array<{serviceId: number; masterId: number}>;
      appointmentId?: number;
    },
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Booking.getBookingSlots(data);

      screenLog.info('response', JSON.stringify(response.data));
      return normalizeBookingSlotsPayload(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postBookingConfirmRequest = createAsyncThunk(
  'booking/postBookingConfirm',
  async (
    data: {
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
      paymentMethod?: 'CARD' | 'GOOGLE_PAY' | 'APPLE_PAY';
      walletToken?: string;
      paymentToken?: string;
      providerToken?: string;
      paymentMethodType?: string;
      applePayToken?: string;
      googlePayToken?: Record<string, unknown>;
      savedPaymentMethodId?: number | null;
    },
    {rejectWithValue},
  ) => {
    try {
      console.log(
        '[booking][thunk][confirm] request',
        JSON.stringify({
          ...data,
          comment: data.comment ? '[present]' : '',
        }),
      );
      const response = await API.Booking.postBookingConfirm(data);

      console.log(
        '[booking][thunk][confirm] response',
        JSON.stringify(response.data),
      );
      return normalizeBookingOrderResponse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      console.log('[booking][thunk][confirm] reject', JSON.stringify(error));
      return rejectWithValue(error);
    }
  },
);

const getBookingRepeatDetailsRequest = createAsyncThunk(
  'booking/getBookingRepeatDetails',
  async (bookingId: number, {rejectWithValue}) => {
    try {
      const response = await API.Booking.getBookingRepeatDetails(bookingId);
      const parsed = bookingRepeatDetailsResponseScheme.parse(response.data);
      const data = parsed.data;
      const specialistsMap = new Map<number, Specialist>();
      for (const service of data.services) {
        if (service.masterId == null) {
          continue;
        }

        if (!specialistsMap.has(service.masterId)) {
          specialistsMap.set(service.masterId, {
            description: '',
            id: service.masterId,
            name: service.masterName ?? '',
            photoUrl: '',
            rating: '',
            title: '',
          });
        }
      }

      const fallbackSpecialist = specialistsMap.values().next().value as
        | Specialist
        | undefined;
      const services: Service[] = data.services.map(item => ({
        categoryId: undefined,
        description: '',
        duration: item.duration,
        id: item.id,
        imageUrl: undefined,
        images: [],
        isGroup: false,
        name: item.title,
        price: String(item.price),
        rating: undefined,
      }));
      const slotMasterByServiceId = new Map<number, number>();
      for (const pair of data.pairs) {
        slotMasterByServiceId.set(pair.serviceId, pair.masterId);
      }

      const slots = services
        .map(service => {
          const specialistId =
            slotMasterByServiceId.get(service.id) ?? fallbackSpecialist?.id;
          if (specialistId == null) {
            return null;
          }

          return {
            specialistId,
            appointmentDate: '',
            serviceId: service.id,
            specialistName: specialistsMap.get(specialistId)?.name ?? '',
          };
        })
        .filter(Boolean) as Array<{
        appointmentDate: string;
        specialistId: number;
        specialistName?: string;
        serviceId?: number;
      }>;
      return {
        services,
        slots,
        address: data.address ?? null,
        bookingId: data.sourceBookingId,
        specialist: fallbackSpecialist,
        specialists: Array.from(specialistsMap.values()),
      };
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postBookingRepeatRequest = createAsyncThunk(
  'booking/postBookingRepeat',
  async (
    data: {
      sourceBookingId: number;
      date: string;
      address: BookingAddressBody;
      paymentMethod: 'CARD' | 'GOOGLE_PAY' | 'APPLE_PAY';
      giftcardCode?: string | null;
      savedPaymentMethod?: number | null;
      walletToken?: string | null;
      paymentToken?: string | null;
      providerToken?: string | null;
      comment?: string | null;
    },
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Booking.postBookingRepeat(
        data.sourceBookingId,
        {
          address: data.address,
          comment: data.comment,
          date: data.date,
          giftcardCode: data.giftcardCode,
          paymentMethod: data.paymentMethod,
          paymentToken: data.paymentToken,
          providerToken: data.providerToken,
          savedPaymentMethod: data.savedPaymentMethod,
          walletToken: data.walletToken,
        },
      );
      return normalizeBookingOrderResponse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postBookingCancelRequest = createAsyncThunk(
  'booking/postBookingCancel',
  async (id: number, {rejectWithValue}) => {
    try {
      const response = await API.Booking.postBookingCancel(id);

      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postBookingEditRequest = createAsyncThunk(
  'booking/postBookingEdit',
  async (
    data: {
      id: number;
      data: {
        specialistIds?: number[];
        appointmentDates?: string[];
        serviceIds?: number[];
        address?: string;
        comment?: string;
        paymentToken?: string;
        providerToken?: string;
        walletToken?: string;
        locationCoords?: {lat: number; lng: number};
        giftCardCode?: string;
        savedPaymentMethodId?: number | null;
        paymentMethod?: 'CARD' | 'GOOGLE_PAY' | 'APPLE_PAY';
        paymentMethodType?: string;
      };
    },
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Booking.postBookingEdit(data.id, data.data);

      return normalizeBookingOrderResponse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const getBookingEditDetailsRequest = createAsyncThunk(
  'booking/getBookingEditDetails',
  async (bookingId: number, {rejectWithValue}) => {
    try {
      const response = await API.Booking.getBookingEditDetails(bookingId);
      return bookingEditDetailsResponseScheme.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postBookingEditPrepareTicketRequest = createAsyncThunk(
  'booking/postBookingEditPrepareTicket',
  async (
    data: {
      bookingId: number;
      date: string;
      pairs?: OpenApiBookingPair[];
      service_elements?: OpenApiBookingPair[];
    },
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Booking.postBookingEditPrepareTicket(
        data.bookingId,
        {
          date: data.date,
          pairs: data.pairs,
          service_elements: data.service_elements,
        },
      );
      return bookingEditPrepareTicketResponseScheme.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postReviewCreateRequest = createAsyncThunk(
  'booking/postReviewCreate',
  async (
    data: {
      bookingId: number;
      comment: string;
      rating: number;
      willRecomend: boolean;
    },
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Booking.postReviewCreate({
        bookingId: data.bookingId,
        mark: data.rating,
        text: data.comment,
        willRecomend: data.willRecomend,
      });

      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postReviewCreateWithAttachmentsRequest = createAsyncThunk(
  'booking/postReviewCreateWithAttachments',
  async (
    data: {
      assets: Asset[];
      bookingId: number;
      comment: string;
      rating: number;
      willRecomend: boolean;
    },
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Booking.postReviewCreate({
        assets: data.assets.length > 0 ? data.assets : undefined,
        bookingId: data.bookingId,
        mark: data.rating,
        text: data.comment,
        willRecomend: data.willRecomend,
      });
      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

export type PostBookingValidateRequestPayload = {
  appointmentDate?: string;
  appointmentDates?: string[];
  serviceIds: number[];
  specialistIds?: number[];
  giftCardCode?: string;
  appointmentId?: number;
  /** When omitted, uses map point or a fallback anchor (pre–SelectLocation flows). */
  address?: BookingAddressBody;
};

const postBookingValidateRequest = createAsyncThunk(
  'booking/postBookingValidate',
  async (
    data: PostBookingValidateRequestPayload,
    {getState, rejectWithValue},
  ) => {
    try {
      const payload =
        data.specialistIds != null && data.specialistIds.length > 0
          ? {
              ...data,
              specialistIds: dedupeSpecialistIdsIfSingle(data.specialistIds),
            }
          : data;

      const built = buildPairsFromLegacyPayload({
        appointmentDate: payload.appointmentDate,
        appointmentDates: payload.appointmentDates,
        serviceIds: payload.serviceIds,
        specialistIds: payload.specialistIds,
      });

      if (built == null) {
        return bookingValidateResponseScheme.parse({
          data: {},
          message: '',
          success: true,
        });
      }

      const state = getState() as RootState;
      const address = resolvePreOrderAddress(payload.address, state);

      const response = await API.Booking.postBookingValidate({
        address,
        appointmentDate: payload.appointmentDate,
        appointmentDates: payload.appointmentDates,
        appointmentId: payload.appointmentId,
        giftCardCode: payload.giftCardCode,
        serviceIds: payload.serviceIds,
        specialistIds: payload.specialistIds,
      });

      return bookingValidateResponseScheme.parse(response.data);
    } catch (er) {
      /** Caller shows toast — avoids duplicate with global handler + fixed copy on SelectLocation. */
      const error: AppError = handleBaseError(er, false);
      /** Plain object: class instances (e.g. ServerError + axiosError) can lose `message` through the action pipeline. */
      return rejectWithValue({message: error.message, name: error.name});
    }
  },
);

const getBookingAreaRequest = createAsyncThunk(
  'booking/getBookingArea',
  async (_, {rejectWithValue}) => {
    try {
      const response = await API.Booking.getBookingArea();

      return bookingAreasResponseScheme.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postBookingPaymentSessionRequest = createAsyncThunk(
  'booking/postBookingPaymentSession',
  async (data: {amount: number}, {rejectWithValue}) => {
    try {
      const response = await API.Checkout.postPaymentSession(data);
      return API.Checkout.extractPaymentSession(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postBookingGroup = createAsyncThunk(
  'booking/postBookingGroup',
  async (
    data: {
      name: string;
      email: string;
      phoneNumber: string;
      numberOfPeople: number;
      comment?: string;
      address: string;
      locationCoords?: {
        lat: number;
        lng: number;
      };
    },
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Booking.postBookingGroup(data);

      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const getPaymentStatusRequest = createAsyncThunk(
  'booking/getPaymentStatus',
  async (invoiceId: number | string, {rejectWithValue}) => {
    try {
      const response = await API.Booking.getPaymentStatus(invoiceId);
      const envelope = response.data as {
        data?: {status?: string; success?: boolean};
        success?: boolean;
      };
      const rawStatus = String(envelope?.data?.status ?? '').toLowerCase();
      const status: 'paid' | 'pending' | 'failed' =
        rawStatus === 'paid'
          ? 'paid'
          : rawStatus === 'failed'
          ? 'failed'
          : 'pending';
      return {
        status,
        success: Boolean(envelope?.data?.success ?? envelope?.success ?? false),
      };
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

export {
  getBookingAreaRequest,
  getBookingEditDetailsRequest,
  getBookingRepeatDetailsRequest,
  getBookingSlotsRequest,
  getMastersNearDateRequest,
  getPaymentStatusRequest,
  postBookingCancelRequest,
  postBookingConfirmRequest,
  postBookingEditPrepareTicketRequest,
  postBookingEditRequest,
  postBookingGroup,
  postBookingMastersServicesRequest,
  postBookingPaymentSessionRequest,
  postBookingRepeatRequest,
  postBookingSpecialistsRequest,
  postBookingValidateRequest,
  postReviewCreateRequest,
  postReviewCreateWithAttachmentsRequest,
};

import {
  categoryScheme,
  serviceScheme,
  specialistScheme,
  createResponseSchema,
  currentOrderScheme,
  repeatOrderScheme,
  masterFullScheme,
  serviceFullScheme,
  validateScheme,
  areaScheme,
  dashboardDataScheme,
} from 'scheme/main.ts';
import {z} from 'zod';

const publicCategoryApiItem = z.object({
  icon: z.string().nullable().optional(),
  id: z.number(),
  title: z.string(),
});

/** GET /api/v1/services/categories — SuccessEnvelope + data[] */
const categoriesResponse = z
  .object({
    data: z.array(publicCategoryApiItem),
    message: z.string().optional(),
    success: z.boolean(),
  })
  .transform(r => ({
    categories: r.data.map(
      (c): z.infer<typeof categoryScheme> => ({
        id: c.id,
        imageUrl: c.icon ?? '',
        name: c.title,
      }),
    ),
    success: r.success,
  }));

const publicMasterCardApi = z.object({
  id: z.number(),
  name: z.string(),
  photo: z.string().nullable().optional(),
  rating: z.number(),
  title: z.string(),
});

const paginationScheme = z.object({
  page: z.number(),
  pageSize: z.number(),
  total: z.number(),
  totalPages: z.number(),
});

/** GET /api/v1/masters/category/:id */
const mastersByCategoryResponse = z
  .object({
    data: z.union([
      z.array(publicMasterCardApi),
      z.object({
        masters: z.array(publicMasterCardApi),
        pagination: paginationScheme.optional(),
      }),
    ]),
    message: z.string().optional(),
    success: z.boolean(),
  })
  .transform(r => {
    const masters = Array.isArray(r.data) ? r.data : r.data.masters;
    const pagination = Array.isArray(r.data) ? undefined : r.data.pagination;
    return {
      pagination,
      specialists: masters.map(
        (m): z.infer<typeof specialistScheme> => ({
          description: '',
          id: m.id,
          name: m.name,
          photoUrl: m.photo ?? '',
          qualifiedServiceIds: undefined,
          rating: String(m.rating),
          title: m.title,
        }),
      ),
      success: r.success,
    };
  });

const bookingSpecialistApiItem = z
  .object({
    id: z.number(),
    name: z.string(),
    photoUrl: z.string().nullable().optional(),
    rating: z.number(),
    /** get-masters / specialists — which selected services this master covers (optional on newer API) */
    serviceIds: z.array(z.number()).optional(),
    title: z.string(),
  })
  .passthrough();

/** POST /api/v1/booking/services/get-masters — data: ServicesGetMastersResponseItem[] */
const bookingSpecialistsEnvelope = z.object({
  data: z.array(bookingSpecialistApiItem),
  message: z.string().optional(),
  success: z.boolean(),
});

/** POST /api/v1/booking/services/get-masters-near-date — data: { page, limit, total, items[] } */
const bookingServicesGetMastersNearDateItem = z
  .object({
    id: z.number(),
    name: z.string(),
    nearDate: z.string(),
    photo: z.string().nullable().optional(),
    rating: z.number(),
    title: z.string().optional(),
  })
  .passthrough();

const bookingServicesGetMastersNearDateEnvelope = z.object({
  data: z.object({
    items: z.array(bookingServicesGetMastersNearDateItem),
    limit: z.number(),
    page: z.number(),
    total: z.number(),
  }),
  message: z.string().optional(),
  success: z.boolean(),
});

const bookingMasterFirstServiceApiItem = z.object({
  duration: z.number(),
  id: z.number(),
  images: z.array(z.string()).default([]),
  masterIds: z.array(z.number()).optional(),
  price: z.number(),
  rating: z.number(),
  title: z.string(),
});

/** POST /api/v1/booking/get-masters-services */
const bookingMastersServicesEnvelope = z.object({
  data: z.array(bookingMasterFirstServiceApiItem),
  message: z.string().optional(),
  success: z.boolean(),
});

/** GET /api/v1/services — SuccessEnvelope + data: { services: PublicServiceCard[], pagination? } */
const publicServiceCardApi = z
  .object({
    duration: z.number(),
    id: z.number(),
    images: z.array(z.string()).nullable().optional(),
    price: z.union([z.number(), z.string()]),
    rating: z.union([z.number(), z.string()]).optional(),
    title: z.string(),
  })
  .passthrough();

const serviceResponse = z
  .object({
    data: z.object({
      pagination: z
        .object({
          page: z.number(),
          pageSize: z.number(),
          total: z.number(),
          totalPages: z.number(),
        })
        .optional(),
      services: z.array(publicServiceCardApi),
    }),
    message: z.string().optional(),
    success: z.boolean(),
  })
  .transform(r => ({
    pagination: r.data.pagination,
    services: r.data.services.map((c): z.infer<typeof serviceScheme> => {
      const rawRating = c.rating;
      const rating =
        rawRating === undefined || rawRating === null
          ? undefined
          : (() => {
              const s = String(rawRating).trim();
              return s === '' ? undefined : s;
            })();

      return {
        rating,
        categoryId: undefined,
        description: '',
        duration: c.duration,
        id: c.id,
        imageUrl: c.images?.[0] ?? undefined,
        images: c.images ?? null,
        isGroup: false,
        name: c.title,
        price: String(c.price),
      };
    }),
    success: r.success,
  }));
const specialistResponse = createResponseSchema({
  specialists: z.array(specialistScheme),
});
const mainScreenResponseScheme = createResponseSchema({
  data: dashboardDataScheme,
  message: z.string(),
});

const masterResponseScheme = createResponseSchema({
  data: masterFullScheme,
  message: z.string().optional(),
});

const serviceFullResponseScheme = createResponseSchema({
  data: serviceFullScheme,
});

/** GET /api/v1/reviews/master/:id | /api/v1/reviews/service/:id — ReviewItem → ReviewCard fields */
const reviewListItemScheme = z
  .object({
    booking_id: z.number().nullable().optional(),
    createdAt: z.string().optional(),
    id: z.number(),
    image: z.string().nullable().optional(),
    mark: z.union([z.number(), z.string()]).transform(v => Number(v)),
    master_id: z.number().nullable().optional(),
    service_id: z.number().nullable().optional(),
    text: z
      .string()
      .nullable()
      .optional()
      .transform(v => v ?? ''),
    userName: z.string().optional(),
    user_id: z.number().nullable().optional(),
    user_name: z.string().optional(),
    willRecomend: z.boolean().optional(),
  })
  .transform(r => ({
    comment: r.text,
    id: r.id,
    rating: r.mark,
    userName: r.user_name ?? r.userName ?? '',
  }));

const reviewsListResponseScheme = createResponseSchema({
  data: z.array(reviewListItemScheme),
  message: z.string().optional(),
});

/** POST /api/v1/booking/pre-order — `data` shape is backend-defined; keep passthrough fields. */
const bookingValidateResponseScheme = createResponseSchema({
  data: validateScheme.optional(),
  message: z.string().optional(),
});

const bookingEditPairScheme = z.object({
  masterId: z.number(),
  serviceId: z.number(),
});

const bookingRepeatDetailsResponseScheme = createResponseSchema({
  data: z.object({
    address: z
      .object({
        lat: z.number(),
        lng: z.number(),
        name: z.string().nullable().optional(),
      })
      .nullable()
      .optional(),
    date: z.string().optional(),
    duration: z.number().optional(),
    master_ids: z.array(z.number()).optional(),
    pairs: z.array(bookingEditPairScheme).default([]),
    services: z.array(
      z.object({
        duration: z.number(),
        id: z.number(),
        masterId: z.number().optional(),
        masterName: z.string().optional(),
        price: z.union([z.number(), z.string()]),
        title: z.string(),
      }),
    ),
    sourceBookingId: z.number(),
    totalPrice: z.number().optional(),
  }),
  message: z.string().optional(),
});

const bookingEditDetailsResponseScheme = createResponseSchema({
  data: z.object({
    address: z
      .object({
        lat: z.number(),
        lng: z.number(),
        name: z.string().nullable().optional(),
      })
      .nullable()
      .optional(),
    bookingId: z.number(),
    date: z.string(),
    duration: z.number().optional(),
    master_ids: z.array(z.number()).optional(),
    pairs: z.array(bookingEditPairScheme).optional(),
    services: z.array(
      z.object({
        duration: z.number(),
        gallery: z.array(z.string()).optional(),
        id: z.number(),
        price: z.number(),
        rating: z.number().optional(),
        selected: z.boolean().optional(),
        title: z.string(),
      }),
    ),
    totalPrice: z.number(),
  }),
  message: z.string().optional(),
});

const bookingEditPrepareTicketResponseScheme = createResponseSchema({
  data: z.object({
    duration: z.number(),
    paymentVariants: z
      .array(
        z.object({
          id: z.enum(['CARD', 'GOOGLE_PAY', 'APPLE_PAY']),
          image: z.string().nullable().optional(),
          name: z.string(),
        }),
      )
      .optional(),
    previousTotalPrice: z.number().optional(),
    priceForPayment: z.number(),
    totalPrice: z.number(),
  }),
  message: z.string().optional(),
});

/** @deprecated typo — use {@link bookingValidateResponseScheme} */
const bookingValidateRespomseScheme = bookingValidateResponseScheme;
const bookingAreasResponseScheme = z
  .object({
    data: z.array(areaScheme),
    message: z.string().optional(),
    success: z.boolean(),
  })
  .transform(payload => ({
    areas: payload.data,
    success: payload.success,
  }));

type Category = z.infer<typeof categoryScheme>;
type Specialist = z.infer<typeof specialistScheme>;
type Service = z.infer<typeof serviceScheme>;
type MasterFull = z.infer<typeof masterFullScheme>;
type CategoryResponse = z.infer<typeof categoriesResponse>;
type ServiceResponse = z.infer<typeof serviceResponse>;
type SpecialistResponse = z.infer<typeof specialistResponse>;
type CurrentOrder = z.infer<typeof currentOrderScheme>;
type RepeatOrder = z.infer<typeof repeatOrderScheme>;
type MainScreenResponse = z.infer<typeof mainScreenResponseScheme>;
type MasterResponse = z.infer<typeof masterResponseScheme>;
type ServiceFullResponse = z.infer<typeof serviceFullResponseScheme>;
type ServiceFull = z.infer<typeof serviceFullScheme>;
type Area = z.infer<typeof areaScheme>;
type ReviewListItem = z.infer<typeof reviewListItemScheme>;

export type {
  Area,
  Category,
  CategoryResponse,
  CurrentOrder,
  MainScreenResponse,
  MasterFull,
  MasterResponse,
  RepeatOrder,
  ReviewListItem,
  Service,
  ServiceFull,
  ServiceFullResponse,
  ServiceResponse,
  Specialist,
  SpecialistResponse,
};

export {
  bookingAreasResponseScheme,
  bookingEditDetailsResponseScheme,
  bookingEditPairScheme,
  bookingEditPrepareTicketResponseScheme,
  bookingMastersServicesEnvelope,
  bookingRepeatDetailsResponseScheme,
  bookingServicesGetMastersNearDateEnvelope,
  bookingSpecialistsEnvelope,
  bookingValidateRespomseScheme,
  bookingValidateResponseScheme,
  categoriesResponse,
  mainScreenResponseScheme,
  masterResponseScheme,
  mastersByCategoryResponse,
  reviewsListResponseScheme,
  serviceFullResponseScheme,
  serviceResponse,
  specialistResponse,
};

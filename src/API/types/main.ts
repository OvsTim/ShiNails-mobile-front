import {
  categoryScheme,
  serviceScheme,
  specialistScheme,
  createResponseSchema,
  currentOrderScheme,
  repeatOrderScheme,
  masterFullScheme,
  serviceFullScheme,
  vaildateScheme,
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

/** GET /api/v1/masters/category/:id */
const mastersByCategoryResponse = z
  .object({
    data: z.array(publicMasterCardApi),
    message: z.string().optional(),
    success: z.boolean(),
  })
  .transform(r => ({
    specialists: r.data.map(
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
  }));

const bookingSpecialistApiItem = z
  .object({
    id: z.number(),
    name: z.string(),
    photoUrl: z.string().nullable().optional(),
    rating: z.number(),
    title: z.string(),
  })
  .passthrough();

/** POST /api/v1/booking/specialists — data: SpecialistsResponseItem[] */
const bookingSpecialistsEnvelope = z.object({
  data: z.array(bookingSpecialistApiItem),
  message: z.string().optional(),
  success: z.boolean(),
});

const serviceResponse = createResponseSchema({
  services: z.array(serviceScheme),
});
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

const bookingValidateRespomseScheme = createResponseSchema({
  data: vaildateScheme,
});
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

export type {
  Area,
  Category,
  CategoryResponse,
  CurrentOrder,
  MainScreenResponse,
  MasterFull,
  MasterResponse,
  RepeatOrder,
  Service,
  ServiceFull,
  ServiceFullResponse,
  ServiceResponse,
  Specialist,
  SpecialistResponse,
};

export {
  bookingAreasResponseScheme,
  bookingSpecialistsEnvelope,
  bookingValidateRespomseScheme,
  categoriesResponse,
  mainScreenResponseScheme,
  masterResponseScheme,
  mastersByCategoryResponse,
  serviceFullResponseScheme,
  serviceResponse,
  specialistResponse,
};

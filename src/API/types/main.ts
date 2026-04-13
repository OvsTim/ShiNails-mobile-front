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

const categoriesResponse = createResponseSchema({
  categories: z.array(categoryScheme),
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
  bookingValidateRespomseScheme,
  categoriesResponse,
  mainScreenResponseScheme,
  masterResponseScheme,
  serviceFullResponseScheme,
  serviceResponse,
  specialistResponse,
};

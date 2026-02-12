import {
  categoryScheme,
  serviceScheme,
  specialistScheme,
  createResponseSchema,
  currentOrderScheme,
  repeatOrderScheme,
  mainScreenScheme,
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
  data: mainScreenScheme,
  userName: z.string(),
});

type Category = z.infer<typeof categoryScheme>;
type Specialist = z.infer<typeof specialistScheme>;
type Service = z.infer<typeof serviceScheme>;
type CategoryResponse = z.infer<typeof categoriesResponse>;
type ServiceResponse = z.infer<typeof serviceResponse>;
type SpecialistResponse = z.infer<typeof specialistResponse>;
type CurrentOrder = z.infer<typeof currentOrderScheme>;
type RepeatOrder = z.infer<typeof repeatOrderScheme>;
type MainScreenResponse = z.infer<typeof mainScreenResponseScheme>;

export type {
  Category,
  CategoryResponse,
  CurrentOrder,
  MainScreenResponse,
  RepeatOrder,
  Service,
  ServiceResponse,
  Specialist,
  SpecialistResponse,
};
export {categoriesResponse, serviceResponse, specialistResponse,mainScreenResponseScheme};

import {
  categoryScheme,
  serviceScheme,
  specialistScheme,
  createResponseSchema,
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

type Category = z.infer<typeof categoryScheme>;
type Specialist = z.infer<typeof specialistScheme>;
type Service = z.infer<typeof serviceScheme>;
type CategoryResponse = z.infer<typeof categoriesResponse>;
type ServiceResponse = z.infer<typeof serviceResponse>;
type SpecialistResponse = z.infer<typeof specialistResponse>;

export type {
  Category,
  CategoryResponse,
  Service,
  ServiceResponse,
  Specialist,
  SpecialistResponse,
};
export {categoriesResponse, serviceResponse, specialistResponse};

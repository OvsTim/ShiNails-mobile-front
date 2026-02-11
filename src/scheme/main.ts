import {z} from 'zod';

const baseResponseSchema = z.object({
  success: z.boolean()
});

const createResponseSchema = <T extends z.ZodRawShape>(additionalFields: T) =>
  baseResponseSchema.extend(additionalFields);

const categoryScheme = z.object({
  id: z.number(),
  imageUrl: z.string(),
  name: z.string(),
});

const serviceScheme = z.object({
  description: z.string(),
  duration: z.number(),
  id: z.number(),
  images: z.array(z.string()),
  isGroup: z.boolean(),
  name: z.string(),
  price: z.string(),
});

const specialistScheme = z.object({
  description: z.string(),
  gallery: z.array(z.string()),
  id: z.number(),
  name: z.string(),
  photoUrl: z.string(),
  rating: z.string(),
});

export {
  categoryScheme,
  createResponseSchema,
  serviceScheme,
  specialistScheme,
};

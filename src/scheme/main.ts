import {z} from 'zod';

const baseResponseSchema = z.object({
  success: z.boolean(),
});

const createResponseSchema = <T extends z.ZodRawShape>(additionalFields: T) =>
  baseResponseSchema.extend(additionalFields);

const categoryScheme = z.object({
  id: z.number(),
  imageUrl: z.string(),
  name: z.string(),
});

/** Accepts string or number from API; empty/absent becomes undefined for UI default. */
const optionalServiceRating = z
  .union([z.string(), z.number()])
  .optional()
  .transform(v => {
    if (v === undefined || v === null) {
      return undefined;
    }

    const s = String(v).trim();
    return s === '' ? undefined : s;
  });

const serviceScheme = z.object({
  categoryId: z.number().optional(),
  description: z.string(),
  duration: z.number(),
  id: z.number(),
  imageUrl: z.string().optional().nullable(),
  // Backend may return `null` entries inside `images` array.
  // We keep `null` array support for "no images", but filter out null elements.
  images: z
    .array(z.string().nullable())
    .nullable()
    .transform(v =>
      v == null ? null : v.filter((x): x is string => x != null),
    ),
  isGroup: z.boolean(),
  name: z.string(),
  price: z.string(),
  rating: optionalServiceRating,
});

const serviceSchemeShort = z.object({
  duration: z.number(),
  id: z.number(),
  name: z.string(),
  price: z.string(),
});

const specialistScheme = z.object({
  categoryId: z.array(z.number()).optional(),
  description: z.string(),
  gallery: z.array(z.string()).optional(),
  id: z.number(),
  name: z.string(),
  photoUrl: z.string(),
  qualifiedServiceIds: z.array(z.number()).optional(),
  rating: z.string(),
  title: z.string(),
});

/** Per-service masters on orders; API may return slim or full objects. */
const orderSpecialistLiteScheme = z
  .object({
    categoryId: z.array(z.number()).optional(),
    description: z.string().optional(),
    gallery: z.array(z.string()).optional(),
    id: z.number(),
    name: z.string(),
    photoUrl: z.string(),
    qualifiedServiceIds: z.array(z.number()).optional(),
    rating: z.string().optional(),
    title: z.string().optional(),
  })
  .passthrough();

const currentOrderScheme = z.object({
  canCancel: z.boolean(),
  date: z.string(),
  id: z.number(),
  services: z.array(serviceSchemeShort),
  specialist: specialistScheme,
  specialists: z.array(orderSpecialistLiteScheme).optional(),
  status: z.string(),
  totalPrice: z.string(),
});

const repeatOrderScheme = z.object({
  id: z.number(),
  services: z.array(serviceSchemeShort),
  specialist: specialistScheme,
  specialists: z.array(orderSpecialistLiteScheme).optional(),
});

const mainScreenScheme = z.object({
  categories: z.array(categoryScheme),
  currentOrder: currentOrderScheme.nullable(),
  masters: z.array(specialistScheme),
  recommendations: z.array(serviceScheme),
  repeatOrder: repeatOrderScheme.nullable(),
});

const masterFullScheme = z.object({
  age: z.number().optional().nullable(),
  description: z.string(),
  gallery: z.array(z.string()),
  id: z.number(),
  name: z.string(),
  photoUrl: z.string(),
  rating: z.string(),
  reviews: z.array(
    z.object({
      comment: z.string(),
      images: z.array(z.string()),
      isRecommended: z.boolean(),
      rating: z.number(),
      userName: z.string(),
    }),
  ),
  tags: z.array(z.string()),
  title: z.string(),
});

const serviceFullScheme = z.object({
  description: z.string(),
  gallery: z.array(z.string()).optional(),
  id: z.number(),
  // Backend may return `null` entries inside `images` array.
  images: z
    .array(z.string().nullable())
    .transform(v => v.filter((x): x is string => x != null)),
  name: z.string(),
  photoUrl: z.string().optional(),
  rating: optionalServiceRating,
  reviews: z.array(z.object()),
  tags: z.array(z.string()),
});

const vaildateScheme = z.object({
  discountApplied: z.string().optional(),
  message: z.string().optional(),
  remainingToPay: z.string().optional(),
  totalDuration: z.number().optional(),
  totalPrice: z.string().optional(),
  transportationFee: z.string().optional(),
});

const areaScheme = z.object({
  id: z.number(),
  name: z.string(),
  points: z.array(
    z.object({
      lat: z.string(),
      lng: z.string(),
      orderIndex: z.number(),
    }),
  ),
});

export {
  areaScheme,
  categoryScheme,
  createResponseSchema,
  currentOrderScheme,
  mainScreenScheme,
  masterFullScheme,
  orderSpecialistLiteScheme,
  repeatOrderScheme,
  serviceFullScheme,
  serviceScheme,
  specialistScheme,
  vaildateScheme,
};

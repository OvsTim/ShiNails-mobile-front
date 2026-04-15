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

const masterReviewLegacyScheme = z.object({
  comment: z.string(),
  images: z.array(z.string()),
  isRecommended: z.boolean(),
  rating: z.number(),
  userName: z.string(),
});

const masterReviewApiScheme = z.object({
  id: z.number().optional(),
  mark: z.union([z.number(), z.string()]).transform(v => Number(v)),
  text: z.string().nullable().optional().transform(v => v ?? ''),
  userName: z.string().optional(),
  user_name: z.string().optional(),
  image: z.string().nullable().optional(),
  createdAt: z.string().optional(),
});

/** PublicMasterDetails (API) or legacy shape; normalizes to UI MasterFull.reviews. */
const masterFullScheme = z
  .object({
    age: z.number().optional().nullable(),
    description: z.string().nullable().optional(),
    experience: z.string().nullable().optional(),
    gallery: z.array(z.string()).optional().default([]),
    id: z.number(),
    name: z.string(),
    photoUrl: z.string().nullable().optional(),
    rating: z.union([z.number(), z.string()]),
    reviews: z
      .array(z.union([masterReviewApiScheme, masterReviewLegacyScheme]))
      .optional()
      .default([]),
    tags: z.array(z.string()).optional().default([]),
    title: z.string(),
  })
  .transform(data => {
    const descriptionParts = [data.description, data.experience].filter(
      (s): s is string => typeof s === 'string' && s.trim().length > 0,
    );
    return {
      age: data.age,
      description: descriptionParts.join('\n\n'),
      gallery: data.gallery,
      id: data.id,
      name: data.name,
      photoUrl: data.photoUrl ?? '',
      rating: String(data.rating),
      reviews: data.reviews.map(r =>
        'mark' in r
          ? {
              comment: r.text,
              images: r.image ? [r.image] : [],
              isRecommended: false,
              rating: r.mark,
              userName: r.userName ?? r.user_name ?? '',
            }
          : r,
      ),
      tags: data.tags,
      title: data.title,
    };
  });

const serviceReviewApiScheme = z.object({
  createdAt: z.string().optional(),
  id: z.number().optional(),
  image: z.string().nullable().optional(),
  mark: z.union([z.number(), z.string()]).transform(v => Number(v)),
  text: z.string().nullable().optional().transform(v => v ?? ''),
  userName: z.string().optional(),
  user_name: z.string().optional(),
});

const serviceReviewLegacyUiScheme = z.object({
  comment: z.string(),
  rating: z.number(),
  userName: z.string(),
});

/** PublicServiceDetails (API) or legacy UI shape; normalizes to ServiceDetail screen model. */
const serviceFullScheme = z
  .object({
    description: z.string().nullable().optional(),
    gallery: z.array(z.string()).optional(),
    id: z.number(),
    images: z
      .array(z.string().nullable())
      .optional()
      .transform(v =>
        v == null ? [] : v.filter((x): x is string => x != null),
      ),
    name: z.string().optional(),
    photoUrl: z.string().optional(),
    rating: optionalServiceRating,
    reviews: z
      .array(z.union([serviceReviewApiScheme, serviceReviewLegacyUiScheme]))
      .optional()
      .default([]),
    tags: z.array(z.string()).optional().default([]),
    title: z.string().optional(),
  })
  .transform(data => {
    const titleOrName = data.title ?? data.name ?? '';
    const gallery = data.gallery ?? [];
    const images =
      data.images.length > 0 ? data.images : gallery.length > 0 ? gallery : [];
    const description = data.description ?? '';
    return {
      description,
      gallery,
      id: data.id,
      images,
      name: titleOrName,
      photoUrl: data.photoUrl,
      rating: data.rating,
      reviews: data.reviews.map(r =>
        'mark' in r && 'text' in r
          ? {
              comment: r.text,
              rating: r.mark,
              userName: r.userName ?? r.user_name ?? '',
            }
          : 'comment' in r
            ? {
                comment: r.comment,
                rating: r.rating,
                userName: r.userName,
              }
            : r,
      ),
      tags: data.tags,
    };
  });

const moneyLikeString = z
  .union([z.string(), z.number()])
  .transform(value => String(value));

const validateDataScheme = z
  .object({
    discountApplied: z.string().optional(),
    message: z.string().optional(),
    remainingToPay: moneyLikeString.optional(),
    totalDuration: z.number().optional(),
    totalPrice: moneyLikeString.optional(),
    transportationFee: moneyLikeString.optional(),
  })
  .passthrough();

/** @deprecated Use `validateDataScheme` */
const vaildateScheme = validateDataScheme;

const validateScheme = validateDataScheme;

const areaScheme = z.object({
  id: z.number(),
  name: z.string(),
  points: z.array(
    z
      .object({
        lat: z.union([z.number(), z.string()]),
        lng: z.union([z.number(), z.string()]),
        order: z.number().optional(),
        orderIndex: z.number().optional(),
      })
      .transform((point, index) => ({
        lat: Number(point.lat),
        lng: Number(point.lng),
        orderIndex: point.orderIndex ?? point.order ?? index,
      })),
  ),
});

const dashboardVisitScheme = z.object({
  canCancel: z.boolean().optional().default(false),
  date: z.string(),
  duration: z.number(),
  id: z.number(),
  /** API may send decimal price as string (e.g. Laravel cast). */
  price: z.union([z.number(), z.string()]).transform(v => Number(v)),
  services: z.array(z.string()),
  status: z.string().optional().default('scheduled'),
});

const dashboardCategoryScheme = z
  .object({
    icon: z.string().nullable(),
    id: z.number(),
    name: z.string().optional(),
    title: z.string().optional(),
  })
  .transform(c => ({
    icon: c.icon,
    id: c.id,
    name: c.name ?? c.title ?? '',
  }));

const dashboardRecommendationScheme = z.object({
  duration: z.number(),
  id: z.number(),
  images: z.array(z.string()),
  name: z.string(),
  /** API may send decimal price as string (e.g. Laravel cast). */
  price: z.union([z.number(), z.string()]).transform(v => Number(v)),
  rating: z.number(),
});

const dashboardTopMasterScheme = z.object({
  id: z.number(),
  name: z.string(),
  photo: z.string().nullable(),
  rating: z.number(),
  title: z.string(),
});

const dashboardUserInfoScheme = z.object({
  lang: z.enum(['en', 'ar']),
  name: z.string().nullable(),
});

const dashboardDataScheme = z.object({
  categories: z.array(dashboardCategoryScheme),
  futureVisit: dashboardVisitScheme.nullable(),
  lastVisit: dashboardVisitScheme.nullable(),
  recommendations: z.array(dashboardRecommendationScheme),
  topMasters: z.array(dashboardTopMasterScheme),
  userInfo: dashboardUserInfoScheme,
});

export {
  areaScheme,
  categoryScheme,
  createResponseSchema,
  currentOrderScheme,
  dashboardCategoryScheme,
  dashboardDataScheme,
  dashboardRecommendationScheme,
  dashboardTopMasterScheme,
  dashboardUserInfoScheme,
  dashboardVisitScheme,
  mainScreenScheme,
  masterFullScheme,
  orderSpecialistLiteScheme,
  repeatOrderScheme,
  serviceFullScheme,
  serviceScheme,
  specialistScheme,
  validateDataScheme,
  validateScheme,
  vaildateScheme,
};

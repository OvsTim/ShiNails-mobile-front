import type {Service, Specialist} from 'api/types';
import type {VisitSlot} from 'appRedux/UserDataSlice.ts';

export type OrderSpecialistInput = {
  id: number;
  name: string;
  photoUrl: string;
  description?: string;
  gallery?: string[];
  qualifiedServiceIds?: number[];
  rating?: string;
  title?: string;
  categoryId?: number[];
};

export function normalizeOrderSpecialistToSpecialist(
  lite: OrderSpecialistInput,
): Specialist {
  return {
    categoryId: lite.categoryId,
    description: lite.description ?? '',
    gallery: lite.gallery ?? [],
    id: lite.id,
    name: lite.name,
    photoUrl: lite.photoUrl,
    qualifiedServiceIds: lite.qualifiedServiceIds,
    rating: lite.rating ?? '',
    title: lite.title ?? '',
  };
}

/**
 * Builds visit slots from services and per-service specialists when lengths match,
 * or replicates a single fallback specialist across all services.
 */
export function buildVisitSlotsFromServicesAndSpecialists(params: {
  services: Pick<Service, 'id'>[];
  specialists?: OrderSpecialistInput[] | null;
  fallbackSpecialist?: Pick<Specialist, 'id' | 'name'> | null;
  appointmentDate: string;
}): VisitSlot[] {
  const {services, specialists, fallbackSpecialist, appointmentDate} = params;
  if (!services.length) {
    return [];
  }

  if (specialists && specialists.length === services.length) {
    return services.map((service, i) => {
      const sp = specialists[i]!;
      const full = normalizeOrderSpecialistToSpecialist(sp);
      return {
        appointmentDate,
        serviceId: service.id,
        specialistId: full.id,
        specialistName: full.name,
      };
    });
  }

  if (fallbackSpecialist) {
    return services.map(service => ({
      appointmentDate,
      serviceId: service.id,
      specialistId: fallbackSpecialist.id,
      specialistName: fallbackSpecialist.name,
    }));
  }

  return [];
}

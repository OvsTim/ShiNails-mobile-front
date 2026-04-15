import type {CurrentOrder, Service, Specialist} from 'api/types';
import type {VisitSlot} from 'appRedux/UserDataSlice';

export type BookingEditDetailsDto = {
  bookingId: number;
  date: string;
  master_ids?: number[];
  pairs?: Array<{serviceId: number; masterId: number}>;
  services: Array<{
    duration: number;
    id: number;
    price: number;
    rating?: number;
    selected?: boolean;
    title: string;
    gallery?: string[];
  }>;
  totalPrice: number;
};

const mapEditDetailsService = (
  service: BookingEditDetailsDto['services'][number],
): Service => ({
  categoryId: undefined,
  description: '',
  duration: service.duration,
  id: service.id,
  imageUrl: service.gallery?.[0],
  images: service.gallery ?? [],
  isGroup: false,
  name: service.title,
  price: String(service.price),
  rating:
    service.rating != null && Number.isFinite(service.rating)
      ? String(service.rating)
      : undefined,
});

const mapEditDetailsToEditServices = (
  details: BookingEditDetailsDto,
): Service[] => {
  const selected = details.services.filter(s => s.selected !== false);
  const source = selected.length > 0 ? selected : details.services;
  return source.map(mapEditDetailsService);
};

const resolvePairsForSlots = (
  details: BookingEditDetailsDto,
  services: Service[],
  currentOrder: CurrentOrder | null | undefined,
): Array<{serviceId: number; masterId: number}> => {
  if (details.pairs != null && details.pairs.length > 0) {
    return details.pairs;
  }

  const masterIds = details.master_ids ?? [];
  if (masterIds.length > 0 && services.length > 0) {
    if (masterIds.length === 1) {
      return services.map(s => ({masterId: masterIds[0]!, serviceId: s.id}));
    }

    if (masterIds.length === services.length) {
      return services.map((s, index) => ({
        masterId: masterIds[index]!,
        serviceId: s.id,
      }));
    }
  }

  const fallbackMasterId = currentOrder?.specialist?.id;
  if (fallbackMasterId != null && services.length > 0) {
    return services.map(s => ({masterId: fallbackMasterId, serviceId: s.id}));
  }

  return [];
};

const mapEditDetailsToPrefill = (params: {
  details: BookingEditDetailsDto;
  currentOrder: CurrentOrder | null | undefined;
}): {
  editAppointmentDate: string;
  editOriginalTotalPrice: number;
  editSelectedSpecialist?: Specialist;
  editServices: Service[];
  selectedVisitSlots: VisitSlot[] | undefined;
} => {
  const {currentOrder, details} = params;
  const editServices = mapEditDetailsToEditServices(details);
  const pairs = resolvePairsForSlots(details, editServices, currentOrder);

  const specialistMap = new Map<number, Specialist>();
  const sourceSpecialists = currentOrder?.specialists ?? [];
  for (const specialist of sourceSpecialists) {
    specialistMap.set(specialist.id, {
      categoryId: specialist.categoryId,
      description: specialist.description ?? '',
      gallery: specialist.gallery,
      id: specialist.id,
      name: specialist.name,
      photoUrl: specialist.photoUrl ?? '',
      qualifiedServiceIds: specialist.qualifiedServiceIds,
      rating: specialist.rating ?? '',
      title: specialist.title ?? '',
    });
  }
  if (currentOrder?.specialist != null) {
    specialistMap.set(currentOrder.specialist.id, currentOrder.specialist);
  }

  const selectedVisitSlots =
    pairs.length > 0
      ? pairs.map(pair => ({
          appointmentDate: details.date,
          serviceId: pair.serviceId,
          specialistId: pair.masterId,
          specialistName: specialistMap.get(pair.masterId)?.name,
        }))
      : undefined;

  const primarySpecialistId = selectedVisitSlots?.[0]?.specialistId;
  const editSelectedSpecialist =
    primarySpecialistId != null
      ? specialistMap.get(primarySpecialistId)
      : currentOrder?.specialist;

  return {
    editAppointmentDate: details.date,
    editSelectedSpecialist,
    editOriginalTotalPrice: details.totalPrice,
    editServices,
    selectedVisitSlots,
  };
};

export {mapEditDetailsToEditServices, mapEditDetailsToPrefill};

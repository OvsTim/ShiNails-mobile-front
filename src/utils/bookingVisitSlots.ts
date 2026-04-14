import type {Service, Specialist} from 'api/types';
import {
  getOrderedSlotsForPayload,
  type VisitSlot,
} from 'appRedux/UserDataSlice.ts';

/** One UI row when every slot is the same specialist (e.g. one master, many services). */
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

/**
 * Distinct specialist count for the current booking selection.
 * If slots carry no specialist ids but `selectedSpecialist` is set, returns 1.
 * Coerces ids with Number() so string/number duplicates from JSON count as one specialist.
 */
export function collapseSlotsIfSingleSpecialist(
  slots: VisitSlot[] | undefined | null,
): VisitSlot[] {
  const list = slots ?? [];
  if (list.length <= 1) {
    return list;
  }

  const ids = new Set(
    list
      .map(s => (s.specialistId != null ? Number(s.specialistId) : NaN))
      .filter(n => Number.isFinite(n)),
  );
  if (ids.size !== 1) {
    return list;
  }

  return [list[0]!];
}

export function dedupeSpecialistIdsIfSingle(specialistIds: number[]): number[] {
  if (specialistIds.length <= 1) {
    return specialistIds;
  }

  const nums = specialistIds
    .map(id => Number(id))
    .filter(n => Number.isFinite(n));
  if (nums.length !== specialistIds.length) {
    return specialistIds.slice();
  }

  const distinct = new Set(nums);
  if (distinct.size === 1) {
    return [nums[0]!];
  }

  return specialistIds.slice();
}

/** If every id is the same specialist, send one entry (booking/validate). */
export function getDistinctSpecialistCount(
  slots: VisitSlot[] | undefined | null,
  selectedSpecialist: Pick<Specialist, 'id'> | null | undefined,
): number {
  const ids = new Set<number>();
  for (const s of slots ?? []) {
    if (s.specialistId == null) continue;
    const n = Number(s.specialistId);
    if (Number.isFinite(n)) ids.add(n);
  }

  if (ids.size === 0 && selectedSpecialist?.id != null) {
    const n = Number(selectedSpecialist.id);
    if (Number.isFinite(n)) return 1;
  }

  return ids.size;
}

/**
 * Group booking — choose specialist: same as {@link isNonGroupAllMastersContinueReady}, plus
 * multiple `VisitSlot` rows that all reference the same specialist (duplicates / stale state)
 * still count as “one master, N services” for showing Continue.
 */
export function isGroupBookingSpecialistContinueReady(
  slots: VisitSlot[] | undefined | null,
  services: Pick<Service, 'id'>[] | undefined | null,
  selectedSpecialist: Pick<Specialist, 'id'> | null | undefined,
): boolean {
  if (isNonGroupAllMastersContinueReady(slots, services, selectedSpecialist)) {
    return true;
  }

  const n = services?.length ?? 0;
  if (n === 0) {
    return false;
  }

  const list = slots ?? [];
  if (getDistinctSpecialistCount(list, selectedSpecialist) !== 1) {
    return false;
  }

  if (list.length < 2) {
    return false;
  }

  const firstSid = list[0]?.specialistId;
  if (firstSid == null) {
    return false;
  }

  const firstNum = Number(firstSid);
  if (!Number.isFinite(firstNum)) {
    return false;
  }

  for (const s of list) {
    if (s.specialistId == null) {
      return false;
    }

    if (Number(s.specialistId) !== firstNum) {
      return false;
    }
  }

  return true;
}

/** Non-group AllMasters: Continue when N×N assignment is complete or one specialist covers all services (e.g. single slot after SelectDateTime). */
export function isNonGroupAllMastersContinueReady(
  slots: VisitSlot[] | undefined | null,
  services: Pick<Service, 'id'>[] | undefined | null,
  selectedSpecialist: Pick<Specialist, 'id'> | null | undefined,
): boolean {
  const n = services?.length ?? 0;
  if (n === 0) {
    return false;
  }

  const list = slots ?? [];
  if (slotsAlignWithSelectedServices(list, services)) {
    return true;
  }

  return (
    list.length === 1 &&
    getDistinctSpecialistCount(list, selectedSpecialist) === 1
  );
}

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
 * Whether `slots` matches `services` count for booking payloads (ordered slots with serviceId,
 * or index-aligned slots without serviceId — same rules as ConfirmOrder).
 */
export const slotsAlignWithSelectedServices = function (
  slots: VisitSlot[] | undefined | null,
  services: Pick<Service, 'id'>[] | undefined | null,
): boolean {
  const n = services?.length ?? 0;
  if (n === 0) {
    return false;
  }

  const list = slots ?? [];
  const ordered = getOrderedSlotsForPayload(list);
  if (ordered.length === n) {
    return true;
  }

  if (ordered.length === 0 && list.length === n) {
    return true;
  }

  return false;
};

export type BookingPayloadSelection = {
  serviceIds: number[];
  specialistIds: number[];
  appointmentDates: string[];
};

/**
 * Build booking payload arrays from selected services + visit slots.
 * Keeps per-slot mapping for group/multi-specialist flows and expands
 * one-slot/one-specialist selection to all selected services.
 */
export function buildBookingPayloadSelection(params: {
  slots: VisitSlot[] | undefined | null;
  services: Pick<Service, 'id'>[] | undefined | null;
  selectedSpecialist: Pick<Specialist, 'id'> | null | undefined;
  appointmentDate: string | undefined | null;
}): BookingPayloadSelection | null {
  const services = params.services ?? [];
  const selectedServiceIds = services.map(s => s.id);
  if (selectedServiceIds.length === 0) return null;

  const slots = params.slots ?? [];
  const globalDate = params.appointmentDate?.trim() ?? '';
  const selectedSpecialistId =
    params.selectedSpecialist?.id != null
      ? Number(params.selectedSpecialist.id)
      : null;

  if (slots.length > 0) {
    let orderedSlots = getOrderedSlotsForPayload(slots);
    if (orderedSlots.length === 0 && slots.length === services.length) {
      orderedSlots = slots.map((slot, idx) => ({
        ...slot,
        serviceId: services[idx].id,
      }));
    }
    if (orderedSlots.length === 0) {
      // Legacy/partial state: one slot without serviceId + multiple services.
      // Expand one specialist/date to all selected services.
      if (slots.length === 1 && selectedServiceIds.length > 1) {
        const sourceSlot = slots[0];
        const slotSpecialistId =
          sourceSlot?.specialistId != null
            ? Number(sourceSlot.specialistId)
            : selectedSpecialistId;
        if (slotSpecialistId == null || !Number.isFinite(slotSpecialistId)) {
          return null;
        }
        const slotDate = sourceSlot?.appointmentDate?.trim() ?? '';
        const effectiveDate = globalDate || slotDate;
        if (!effectiveDate) return null;
        return {
          serviceIds: selectedServiceIds,
          specialistIds: selectedServiceIds.map(() => slotSpecialistId),
          appointmentDates: selectedServiceIds.map(() => effectiveDate),
        };
      }
      return null;
    }

    const slotSpecialistIds: number[] = [];
    for (const slot of orderedSlots) {
      const specialistId = Number(slot.specialistId);
      if (!Number.isFinite(specialistId)) return null;
      slotSpecialistIds.push(specialistId);
    }
    const distinctSpecialists = new Set(slotSpecialistIds);

    if (slots.length === 1 && selectedServiceIds.length > 1 && distinctSpecialists.size === 1) {
      const specialistId = slotSpecialistIds[0];
      const slotDate = orderedSlots[0]?.appointmentDate?.trim() ?? '';
      const effectiveDate = globalDate || slotDate;
      if (!effectiveDate) return null;
      return {
        serviceIds: selectedServiceIds,
        specialistIds: selectedServiceIds.map(() => specialistId),
        appointmentDates: selectedServiceIds.map(() => effectiveDate),
      };
    }

    const serviceIds: number[] = [];
    const appointmentDates: string[] = [];
    for (let idx = 0; idx < orderedSlots.length; idx += 1) {
      const slot = orderedSlots[idx];
      if (slot.serviceId == null) return null;
      serviceIds.push(slot.serviceId);
      const slotDate = slot.appointmentDate?.trim() ?? '';
      appointmentDates.push(slotDate || (slots.length === 1 ? globalDate : ''));
    }
    if (appointmentDates.some(d => !d)) return null;

    return {serviceIds, specialistIds: slotSpecialistIds, appointmentDates};
  }

  if (selectedSpecialistId == null || !Number.isFinite(selectedSpecialistId)) {
    return null;
  }
  if (!globalDate) return null;

  return {
    serviceIds: selectedServiceIds,
    specialistIds: [selectedSpecialistId],
    appointmentDates: [globalDate],
  };
}

/** OpenAPI `masterId` maps from UI `specialistId`. */
export type OpenApiBookingPair = {serviceId: number; masterId: number};

export function buildPairsForSlotsByDate(params: {
  services: Pick<Service, 'id'>[] | undefined | null;
  slots: VisitSlot[] | undefined | null;
  selectedSpecialist: Pick<Specialist, 'id'> | null | undefined;
  specialistIdOverride?: number;
}): OpenApiBookingPair[] {
  const services = params.services ?? [];
  if (services.length === 0) {
    return [];
  }

  if (params.specialistIdOverride != null) {
    const specialistId = Number(params.specialistIdOverride);
    if (!Number.isFinite(specialistId)) {
      return [];
    }
    return services.map(service => ({
      serviceId: service.id,
      masterId: specialistId,
    }));
  }

  const orderedSlots = getOrderedSlotsForPayload(params.slots ?? []);
  if (orderedSlots.length > 0) {
    return orderedSlots
      .map(slot => ({
        serviceId: slot.serviceId,
        masterId: Number(slot.specialistId),
      }))
      .filter(
        (pair): pair is OpenApiBookingPair =>
          pair.serviceId != null && Number.isFinite(pair.masterId),
      );
  }

  if (params.selectedSpecialist?.id != null) {
    const specialistId = Number(params.selectedSpecialist.id);
    if (!Number.isFinite(specialistId)) {
      return [];
    }
    return services.map(service => ({
      serviceId: service.id,
      masterId: specialistId,
    }));
  }

  return [];
}

export function withAppointmentDateForAllSlots(
  slots: VisitSlot[] | undefined | null,
  appointmentDate: string,
): VisitSlot[] {
  return (slots ?? []).map(slot => ({
    ...slot,
    appointmentDate,
  }));
}

/**
 * Builds `date` + `pairs` for `POST /api/v1/booking/pre-order` and `.../order`.
 * Returns null if selection is incomplete. Uses a single ISO `date`; all slot dates must match.
 */
export function buildOpenApiBookingCore(
  selection: BookingPayloadSelection | null,
): {date: string; pairs: OpenApiBookingPair[]} | null {
  if (!selection) {
    return null;
  }
  const {serviceIds, specialistIds, appointmentDates} = selection;
  if (
    serviceIds.length === 0 ||
    specialistIds.length !== serviceIds.length ||
    appointmentDates.length !== serviceIds.length
  ) {
    return null;
  }

  const pairs: OpenApiBookingPair[] = serviceIds.map((serviceId, i) => ({
    masterId: Number(specialistIds[i]),
    serviceId,
  }));
  if (pairs.some(p => !Number.isFinite(p.masterId))) {
    return null;
  }

  const trimmedDates = appointmentDates.map(d => d.trim()).filter(Boolean);
  if (trimmedDates.length !== appointmentDates.length) {
    return null;
  }

  const first = trimmedDates[0]!;
  const allEqual = trimmedDates.every(d => d === first);
  if (!allEqual) {
    return null;
  }

  return {date: first, pairs};
}

/**
 * Same as SelectLocation pre-order: `buildBookingPayloadSelection` plus legacy fallbacks
 * when slots/dates are partially filled.
 */
export function resolveBookingPayloadSelectionWithFallback(params: {
  appointmentDate: string | undefined | null;
  selectedSpecialist: Pick<Specialist, 'id'> | null | undefined;
  services: Pick<Service, 'id'>[] | undefined | null;
  slots: VisitSlot[] | undefined | null;
}): BookingPayloadSelection | null {
  let payloadSelection = buildBookingPayloadSelection({
    appointmentDate: params.appointmentDate,
    selectedSpecialist: params.selectedSpecialist,
    services: params.services,
    slots: params.slots,
  });
  if (!payloadSelection) {
    const serviceIds = (params.services ?? []).map(s => s.id);
    const slotRows = params.slots ?? [];
    const slotSpecialistIds = slotRows
      .map(slot => Number(slot.specialistId))
      .filter(id => Number.isFinite(id));
    const effectiveDate =
      params.appointmentDate?.trim() ||
      slotRows
        .find(s => (s.appointmentDate ?? '').trim().length > 0)
        ?.appointmentDate?.trim() ||
      '';
    if (serviceIds.length > 0 && effectiveDate.length > 0) {
      if (slotSpecialistIds.length === 1) {
        const sid = slotSpecialistIds[0]!;
        payloadSelection = {
          serviceIds,
          specialistIds: serviceIds.map(() => sid),
          appointmentDates: serviceIds.map(() => effectiveDate),
        };
      } else if (slotSpecialistIds.length === serviceIds.length) {
        payloadSelection = {
          serviceIds,
          specialistIds: slotSpecialistIds,
          appointmentDates: serviceIds.map(() => effectiveDate),
        };
      } else if (params.selectedSpecialist?.id != null) {
        const sid = Number(params.selectedSpecialist.id);
        if (Number.isFinite(sid)) {
          payloadSelection = {
            serviceIds,
            specialistIds: serviceIds.map(() => sid),
            appointmentDates: serviceIds.map(() => effectiveDate),
          };
        }
      }
    }
  }

  return payloadSelection;
}

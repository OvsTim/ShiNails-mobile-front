import type {CurrentOrder, HistoryOrder, RepeatOrder} from 'api/types';
import {normalizeOrderSpecialistToSpecialist} from 'utils/bookingVisitSlots';

function buildSpecialistFromHistory(
  order: HistoryOrder,
): CurrentOrder['specialist'] {
  const specialist = order.specialist;
  return {
    description: '',
    gallery: [],
    id: specialist?.id ?? 0,
    name: specialist?.name ?? '',
    photoUrl: specialist?.photoUrl ?? '',
    rating: '',
    title: '',
  };
}

function buildServicesFromHistory(
  order: HistoryOrder,
): CurrentOrder['services'] {
  return order.services
    .filter(service => service.id != null)
    .map(service => ({
      duration: service.duration,
      id: service.id!,
      name: service.name,
      price: service.price,
    }));
}

export function historyToCurrentOrder(order: HistoryOrder): CurrentOrder {
  return {
    canCancel: true,
    date: order.date,
    id: order.id,
    services: buildServicesFromHistory(order),
    specialist: buildSpecialistFromHistory(order),
    ...(order.specialists?.length
      ? {
          specialists: order.specialists.map(
            normalizeOrderSpecialistToSpecialist,
          ),
        }
      : {}),
    status: order.status,
    totalPrice: order.totalPrice,
  };
}

export function historyToRepeatOrder(order: HistoryOrder): RepeatOrder {
  return {
    id: order.id,
    services: buildServicesFromHistory(order),
    specialist: buildSpecialistFromHistory(order),
    ...(order.specialists?.length
      ? {
          specialists: order.specialists.map(
            normalizeOrderSpecialistToSpecialist,
          ),
        }
      : {}),
  };
}

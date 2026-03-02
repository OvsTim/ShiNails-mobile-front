import type {CurrentOrder, HistoryOrder, RepeatOrder} from 'api/types';

function buildSpecialistFromHistory(order: HistoryOrder): CurrentOrder['specialist'] {
  const {specialist} = order;
  return {
    id: specialist.id,
    name: specialist.name,
    photoUrl: specialist.photoUrl,
    description: '',
    gallery: [],
    rating: '',
    title: '',
  };
}

function buildServicesFromHistory(order: HistoryOrder): CurrentOrder['services'] {
  return order.services;
}

export function historyToCurrentOrder(order: HistoryOrder): CurrentOrder {
  return {
    id: order.id,
    date: order.date,
    status: order.status,
    totalPrice: order.totalPrice,
    canCancel: true,
    specialist: buildSpecialistFromHistory(order),
    services: buildServicesFromHistory(order),
  };
}

export function historyToRepeatOrder(order: HistoryOrder): RepeatOrder {
  return {
    id: order.id,
    specialist: buildSpecialistFromHistory(order),
    services: buildServicesFromHistory(order),
  };
}

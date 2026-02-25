import type {CurrentOrder, HistoryOrder, RepeatOrder} from 'api/types';

function buildSpecialistFromHistory(order: HistoryOrder): CurrentOrder['specialist'] {
  return {
    id: 0,
    name: order.specialistName,
    description: '',
    gallery: [],
    photoUrl: '',
    rating: '',
    title: '',
  };
}

function buildServicesFromHistory(order: HistoryOrder): CurrentOrder['services'] {
  const name = order.services.length > 0 ? order.services.join(', ') : '';
  return [{id: 0, name, duration: 0, price: order.totalPrice}];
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

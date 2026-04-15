import type {CurrentOrder, HistoryOrder, RepeatOrder} from 'api/types';
import {
  visitFlatToCurrentOrder,
  visitFlatToRepeatOrder,
} from 'utils/visitContractAdapters';

export const historyToCurrentOrder = (order: HistoryOrder): CurrentOrder =>
  visitFlatToCurrentOrder({
    canCancel: order.canCancel,
    date: order.date,
    duration: order.duration,
    id: order.id,
    price: order.price,
    services: order.services,
    status: order.status,
  });

export const historyToRepeatOrder = (order: HistoryOrder): RepeatOrder =>
  visitFlatToRepeatOrder(order);

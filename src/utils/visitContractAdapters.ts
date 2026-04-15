import type {CurrentOrder, RepeatOrder} from 'api/types';

/** Parsed dashboard visit / visit-history item (flat API contract). */
export type DashboardVisitParsed = {
  canCancel: boolean;
  date: string;
  duration: number;
  id: number;
  price: number;
  services: string[];
  status: string;
};

const splitMinutes = (total: number, parts: number): number[] => {
  if (parts <= 0) {
    return [];
  }

  const safe = Math.max(0, Math.floor(total));
  const base = Math.floor(safe / parts);
  const remainder = safe - base * parts;

  return Array.from({length: parts}, (_, i) => base + (i < remainder ? 1 : 0));
};

/** Split total price (SAR, possibly decimals) into `parts` amounts that sum to `total`. */
const splitPriceSar = (total: number, parts: number): string[] => {
  if (parts <= 0) {
    return [];
  }

  const cents = Math.round(total * 100);
  const base = Math.floor(cents / parts);
  const remainder = cents - base * parts;

  return Array.from({length: parts}, (_, i) =>
    String((base + (i < remainder ? 1 : 0)) / 100),
  );
};

/** Negative ids — not used in catalog; stable per booking row. */
const syntheticServiceId = (orderId: number, index: number): number =>
  -1_000_000_000 - orderId * 1_000 - index;

const buildSyntheticServices = (item: {
  id: number;
  duration: number;
  price: number;
  services: string[];
}): CurrentOrder['services'] => {
  const names = item.services.length > 0 ? item.services : [''];

  const durations = splitMinutes(item.duration, names.length);
  const prices = splitPriceSar(item.price, names.length);

  return names.map((name, index) => ({
    name,
    duration: durations[index] ?? 0,
    id: syntheticServiceId(item.id, index),
    price: prices[index] ?? '0',
  }));
};

const buildSpecialistPlaceholder = (): CurrentOrder['specialist'] => ({
  description: '',
  gallery: [],
  id: 0,
  name: '',
  photoUrl: '',
  rating: '',
  title: '',
});

/** Maps flat visit contract to `CurrentOrder` (e.g. dashboard `futureVisit`, history scheduled). */
const visitFlatToCurrentOrder = (item: DashboardVisitParsed): CurrentOrder => ({
  canCancel: item.canCancel,
  date: item.date,
  id: item.id,
  services: buildSyntheticServices(item),
  specialist: buildSpecialistPlaceholder(),
  status: item.status,
  totalPrice: String(item.price),
});

/** Maps flat visit contract to `RepeatOrder` (e.g. dashboard `lastVisit`, history repeat). */
const visitFlatToRepeatOrder = (item: {
  id: number;
  duration: number;
  price: number;
  services: string[];
}): RepeatOrder => ({
  id: item.id,
  services: buildSyntheticServices(item),
  specialist: buildSpecialistPlaceholder(),
});

const dashboardVisitToCurrentOrder = (v: DashboardVisitParsed): CurrentOrder =>
  visitFlatToCurrentOrder(v);

const dashboardVisitToRepeatOrder = (
  v: Pick<DashboardVisitParsed, 'id' | 'duration' | 'price' | 'services'>,
): RepeatOrder => visitFlatToRepeatOrder(v);

export {
  dashboardVisitToCurrentOrder,
  dashboardVisitToRepeatOrder,
  visitFlatToCurrentOrder,
  visitFlatToRepeatOrder,
};

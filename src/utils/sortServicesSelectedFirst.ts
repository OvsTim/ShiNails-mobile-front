import {Service} from 'api/types';

/**
 * Returns a new array with services whose id is in selectedIds first,
 * preserving relative order within selected and within unselected.
 * Used for focus-based list sorting (sort only on screen focus).
 */
export function sortServicesSelectedFirst(
  services: Service[],
  selectedIds: number[],
): Service[] {
  if (!selectedIds.length) return services;
  const selectedIdsSet = new Set(selectedIds);
  const selected = services.filter(s => selectedIdsSet.has(s.id));
  const rest = services.filter(s => !selectedIdsSet.has(s.id));
  return [...selected, ...rest];
}

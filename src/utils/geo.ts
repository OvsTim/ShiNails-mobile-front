import type {Area} from 'API/types/main.ts';

/**
 * Ray-casting algorithm to determine if a point lies inside a polygon.
 */
function isPointInPolygon(
  point: {latitude: number; longitude: number},
  polygon: Array<{latitude: number; longitude: number}>,
): boolean {
  const {latitude: y, longitude: x} = point;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].longitude;
    const yi = polygon[i].latitude;
    const xj = polygon[j].longitude;
    const yj = polygon[j].latitude;
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) {
      inside = !inside;
    }
  }

  return inside;
}

/**
 * Returns true if the point is inside at least one of the provided service areas.
 * Returns false (non-blocking) when no areas are defined.
 */
export function isPointInAnyPolygon(
  point: {latitude: number; longitude: number},
  areas: Area[] | undefined,
): boolean {
  if (!areas?.length) {
    return true;
  }

  return areas.some(area => {
    const polygon = area.points.map(p => ({
      latitude: parseFloat(p.lat),
      longitude: parseFloat(p.lng),
    }));
    return isPointInPolygon(point, polygon);
  });
}

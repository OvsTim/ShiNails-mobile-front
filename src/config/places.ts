
const GEOCODE_BASE = 'https://maps.googleapis.com/maps/api/geocode/json';


export async function getReverseGeocodeAddress(
  latitude: number,
  longitude: number,
  language?: string,
): Promise<string> {
  const key = 'AIzaSyDEIdg_t8MTo1Q0nUW4va1lUl7fkIsh4p4';
  if (!key) return '';

  const lang = language ? `&language=${language}` : '';
  const url = `${GEOCODE_BASE}?latlng=${latitude},${longitude}&key=${key}${lang}`;
  const res = await fetch(url);
  const data = (await res.json()) as {
    status: string;
    results?: Array<{formatted_address?: string}>;
  };

  if (data.status !== 'OK' || !data.results?.[0]) return '';
  return data.results[0].formatted_address ?? '';
}

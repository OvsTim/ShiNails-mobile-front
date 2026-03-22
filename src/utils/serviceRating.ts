const DEFAULT_SERVICE_RATING_DISPLAY = '5.00';

export function displayServiceRating(
  rating: string | undefined,
): string {
  if (rating == null) {
    return DEFAULT_SERVICE_RATING_DISPLAY;
  }
  const trimmed = rating.trim();
  return trimmed === '' ? DEFAULT_SERVICE_RATING_DISPLAY : trimmed;
}

/** Image URLs from the API are absolute; this only normalizes empty values. */
export const getImagePath = (imagePath?: string) => imagePath ?? '';

// 5 MB
export const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_PHOTO_DIMENSION = 1280;

import {base_url} from 'utils/enviroment.ts';

// 5 MB
export const getImagePath = (imagePath?: string) => {
  if (!imagePath) return '';
  if (
    imagePath.startsWith('http://') ||
    imagePath.startsWith('https://') ||
    imagePath.startsWith('file://') ||
    imagePath.startsWith('data:')
  ) {
    return imagePath;
  }

  return `${base_url}${imagePath}`;
};

export const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_PHOTO_DIMENSION = 1280;

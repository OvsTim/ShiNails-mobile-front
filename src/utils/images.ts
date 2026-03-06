import {base_url} from 'utils/enviroment.ts';

// 5 MB
export const getImagePath = (imagePath: string) => {
  return `${base_url}${imagePath}`;
};

export const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024;

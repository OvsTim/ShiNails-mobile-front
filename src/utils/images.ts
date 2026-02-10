import {base_url} from 'utils/enviroment.ts';

export const getImagePath = (imagePath: string) => {
  return `${base_url.slice(0, -1)}${imagePath}`;
};

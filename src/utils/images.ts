import {base_url} from 'utils/enviroment.ts';

export const getImagePath = (imagePath: string) => {
  console.log('getImagePath', `${base_url}${imagePath}`);
  return `${base_url}${imagePath}`;
};

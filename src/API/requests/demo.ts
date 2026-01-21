import {axiosApiInstance} from 'api/index';
import {Post} from 'api/types';

const getPostsList = () => axiosApiInstance.get<Post[]>('/posts');

const getPostsListError = () =>
  axiosApiInstance.get<Post[]>(':1111/posts', {timeout: 1000});

export {getPostsList, getPostsListError};

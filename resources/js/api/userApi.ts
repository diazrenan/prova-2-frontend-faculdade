import clientApi from './clientApi.js';
import createCrudApi from './createCrudApi.js';
import type { User, UserCreate, UserUpdate, Paginated } from '../types/models.js';

export const userApi = createCrudApi<User, UserCreate, UserUpdate>('/users');

export const searchUsers = async (
  q: string,
  page = 1
): Promise<Paginated<User>> => {
  const response = await clientApi.get<Paginated<User>>('/search/users', {
    params: { q, page },
  });
  return response.data;
};

import clientApi from './clientApi.js';
import type { Paginated, PaginatedWithCache } from '../types/models.js';

const createCrudApi = <
  T extends { id: number },
  TCreate,
  TUpdate = Partial<TCreate>,
>(resource: string) => {
  const list = async (page = 1, limit = 10): Promise<PaginatedWithCache<T>> => {
    const response = await clientApi.get<Paginated<T>>(resource, {
      params: { page, limit },
    });

    const cacheStatus = String(response.headers['x-cache'] ?? 'MISS').toUpperCase();

    return { ...response.data, cacheStatus };
  };

  const create = async (body: TCreate): Promise<T> => {
    const response = await clientApi.post<T>(resource, body);
    return response.data;
  };

  const update = async (id: number, body: TUpdate): Promise<T> => {
    const response = await clientApi.put<T>(`${resource}/${id}`, body);
    return response.data;
  };

  const remove = async (id: number): Promise<void> => {
    await clientApi.delete(`${resource}/${id}`);
  };

  return { list, create, update, remove };
};

export default createCrudApi;

import { clientApi } from "./clientApi";

export const createCrudApi = <T>(basePath: string) => ({
  list: () =>
    clientApi.get<T[]>(basePath).then((r) => r.data),

  get: (id: number) =>
    clientApi.get<T>(`${basePath}/${id}`).then((r) => r.data),

  create: (body: Partial<T>) =>
    clientApi.post<T>(basePath, body).then((r) => r.data),

  update: (id: number, body: Partial<T>) =>
    clientApi.put<T>(`${basePath}/${id}`, body).then((r) => r.data),

  remove: (id: number) =>
    clientApi.delete(`${basePath}/${id}`).then((r) => r.data),
});

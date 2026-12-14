import * as UserService from '../../Services/UserService.js';

const index = async (request, response) => {
  const page = Number(request.query.page ?? 1);
  const limit = Number(request.query.limit ?? 10);

  const { data, cacheStatus } = await UserService.listPaginated(page, limit);

  response.set('X-Cache', cacheStatus);
  response.status(200).json(data);
};

export { index };

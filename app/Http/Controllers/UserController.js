import * as UserService from '../../Services/UserService.js';

const index = async (request, response, next) => {
  try {
    const page = Number(request.query.page ?? 1);
    const limit = Number(request.query.limit ?? 10);

    const { data, cacheStatus } = await UserService.listPaginated(page, limit);

    response.set('X-Cache', cacheStatus);
    return response.status(200).json(data);
  } catch (error) {
    return next(error);
  }
};

export { index };

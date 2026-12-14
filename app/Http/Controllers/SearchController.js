import * as ElasticService from '../../Services/ElasticService.js';

const searchUsers = async (request, response, next) => {
  try {
    const q = String(request.query.q ?? '');
    const page = Number(request.query.page ?? 1);
    const limit = Number(request.query.limit ?? 10);

    const result = await ElasticService.searchUsers(q, page, limit);
    return response.status(200).json(result);
  } catch (error) {
    return next(error);
  }
};

export { searchUsers };

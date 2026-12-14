import * as ElasticService from '../../Services/ElasticService.js';

const searchUsers = async (request, response) => {
  const q = String(request.query.q ?? '');
  const page = Number(request.query.page ?? 1);
  const limit = Number(request.query.limit ?? 10);

  const result = await ElasticService.searchUsers(q, page, limit);
  response.status(200).json(result);
};

export { searchUsers };

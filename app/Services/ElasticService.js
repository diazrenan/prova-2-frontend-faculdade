import { Client } from '@elastic/elasticsearch';

const client = new Client({ node: process.env.ELASTICSEARCH_URL });

const searchUsers = async (query, page = 1, limit = 10) => {
  const from = (page - 1) * limit;

  const response = await client.search({
    index: 'users',
    body: {
      from,
      size: limit,
      _source: { excludes: ['password'] },
      query: {
        multi_match: {
          query,
          fields: ['name', 'email'],
          fuzziness: 'AUTO',
        },
      },
    },
  });

  const total = typeof response.hits.total === 'number'
    ? response.hits.total
    : response.hits.total.value;

  const data = response.hits.hits.map((hit) => ({ id: hit._id, ...hit._source }));

  const isLastPage = page * limit >= total;
  const next = isLastPage ? null : page + 1;

  return { page, limit, total, next, data };
};

export { searchUsers };

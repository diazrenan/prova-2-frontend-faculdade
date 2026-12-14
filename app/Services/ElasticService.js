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

import { User } from '../Models/index.js';

/**
 * Fetches a user from Postgres and indexes it in Elasticsearch.
 * @param {number} userId
 */
const indexUser = async (userId) => {
  const user = await User.findByPk(userId);
  if (!user) return;

  const doc = { id: user.id, name: user.name, email: user.email };

  await client.index({
    index: 'users',
    id: String(userId),
    document: doc,
  });
};

/**
 * Removes a user document from Elasticsearch.
 * @param {number} userId
 */
const deleteUser = async (userId) => {
  await client.delete({ index: 'users', id: String(userId) });
};

export { searchUsers, indexUser, deleteUser };

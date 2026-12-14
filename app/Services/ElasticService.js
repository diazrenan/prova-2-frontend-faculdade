import "dotenv/config";
import { Client } from "@elastic/elasticsearch";
import { User } from "../Models/index.js";

const client = new Client({ node: process.env.ELASTICSEARCH_URL });

const INDEX = "users";

/**
 * Full-text search for users by name or email.
 * @param {string} query
 * @param {number} page
 * @param {number} limit
 */
const searchUsers = async (query, page = 1, limit = 10) => {
  const from = (page - 1) * limit;

  const result = await client.search({
    index: INDEX,
    from,
    size: limit,
    query: {
      multi_match: {
        query,
        fields: ["name", "email"],
        fuzziness: "AUTO",
      },
    },
  });

  const hits = result.hits.hits.map((h) => h._source);
  const total =
    typeof result.hits.total === "object"
      ? result.hits.total.value
      : result.hits.total;

  return { data: hits, total, page, limit };
};

/**
 * Fetches a user from Postgres and indexes it in Elasticsearch.
 * @param {number} userId
 */
const indexUser = async (userId) => {
  const user = await User.findByPk(userId);

  if (!user) return;

  const doc = { id: user.id, name: user.name, email: user.email };

  await client.index({
    index: INDEX,
    id: String(userId),
    document: doc,
  });
};

/**
 * Removes a user document from Elasticsearch.
 * @param {number} userId
 */
const deleteUser = async (userId) => {
  await client.delete({ index: INDEX, id: String(userId) });
};

export { searchUsers, indexUser, deleteUser };

import { User, Address, Course } from '../Models/index.js';
import { getCache, setCache, invalidatePattern } from './RedisService.js';
import { recordCacheHit, recordCacheMiss } from './MetricsService.js';
import { publishToQueue } from './QueueService.js';

const sanitizeUser = (user) => {
  const { password: _password, ...safe } = user.toJSON();
  return safe;
};

const listPaginated = async (page = 1, limit = 10) => {
  const cacheKey = `users:list:p${page}:l${limit}`;
  const cached = await getCache(cacheKey);

  if (cached) {
    recordCacheHit();
    return { data: cached, cacheStatus: 'HIT' };
  }

  recordCacheMiss();

  const { count, rows } = await User.findAndCountAll({
    attributes: { exclude: ['password'] },
    limit,
    offset: (page - 1) * limit,
    order: [['id', 'ASC']],
  });

  const isLastPage = page * limit >= count;
  const next = isLastPage ? null : page + 1;

  const result = { page, limit, total: count, next, data: rows.map((u) => u.toJSON()) };

  await setCache(cacheKey, result, 60);

  return { data: result, cacheStatus: 'MISS' };
};

const getById = async (id) => {
  const user = await User.findByPk(id, {
    attributes: { exclude: ['password'] },
    include: [
      { association: 'addresses' },
      { association: 'courses' },
    ],
  });

  if (!user) {
    const error = new Error('Usuário não encontrado.');
    error.status = 404;
    throw error;
  }

  return user.toJSON();
};

const updateMe = async (userId, { name, email }) => {
  const user = await User.findByPk(userId);

  if (!user) {
    const error = new Error('Usuário não encontrado.');
    error.status = 404;
    throw error;
  }

  await user.update({ name, email });
  await invalidatePattern('users:list:*');

  try {
    await publishToQueue('sync-elastic', { action: 'index', userId });
  } catch {
    // falha no enfileiramento não impede a atualização
  }

  return sanitizeUser(user);
};

const updatePicture = async (userId, filename) => {
  const user = await User.findByPk(userId);

  if (!user) {
    const error = new Error('Usuário não encontrado.');
    error.status = 404;
    throw error;
  }

  await user.update({ picture: filename });
  await invalidatePattern('users:list:*');

  return sanitizeUser(user);
};

export { listPaginated, getById, updateMe, updatePicture };

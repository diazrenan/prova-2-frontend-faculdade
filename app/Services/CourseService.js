import { Course, User, UserCourse } from '../Models/index.js';
import { getCache, setCache, invalidatePattern } from './RedisService.js';
import { recordCacheHit, recordCacheMiss } from './MetricsService.js';

const listPaginated = async (page = 1, limit = 10) => {
  const cacheKey = `courses:list:p${page}:l${limit}`;
  const cached = await getCache(cacheKey);

  if (cached) {
    recordCacheHit();
    return { data: cached, cacheStatus: 'HIT' };
  }

  recordCacheMiss();

  const { count, rows } = await Course.findAndCountAll({
    limit,
    offset: (page - 1) * limit,
    order: [['id', 'ASC']],
  });

  const isLastPage = page * limit >= count;
  const next = isLastPage ? null : page + 1;

  const result = { page, limit, total: count, next, data: rows.map((c) => c.toJSON()) };

  await setCache(cacheKey, result, 60);

  return { data: result, cacheStatus: 'MISS' };
};

const create = async ({ name, professor }) => {
  const course = await Course.create({ name, professor });
  await invalidatePattern('courses:list:*');
  return course;
};

const update = async (id, payload) => {
  const course = await Course.findByPk(id);

  if (!course) {
    const error = new Error('Curso não encontrado.');
    error.status = 404;
    throw error;
  }

  await course.update(payload);
  await invalidatePattern('courses:list:*');
  return course;
};

const remove = async (id) => {
  const course = await Course.findByPk(id);

  if (!course) {
    const error = new Error('Curso não encontrado.');
    error.status = 404;
    throw error;
  }

  await course.destroy();
  await invalidatePattern('courses:list:*');
};

const listUserCourses = async (userId) => {
  const user = await User.findByPk(userId, {
    include: [{ association: 'courses' }],
  });

  if (!user) {
    const error = new Error('Usuário não encontrado.');
    error.status = 404;
    throw error;
  }

  return user.courses;
};

const syncUserCourses = async (userId, courseIds) => {
  const ids = Array.isArray(courseIds) ? courseIds : [courseIds];

  const records = ids.map((courseId) => ({ user_id: userId, course_id: courseId }));

  await UserCourse.bulkCreate(records, { ignoreDuplicates: true });
  await invalidatePattern('users:list:*');
};

const unenrollUserCourse = async (userId, courseId) => {
  const enrollment = await UserCourse.findOne({
    where: { user_id: userId, course_id: courseId },
  });

  if (!enrollment) {
    const error = new Error('Matrícula não encontrada.');
    error.status = 404;
    throw error;
  }

  await enrollment.destroy();
  await invalidatePattern('users:list:*');
};

export { listPaginated, create, update, remove, listUserCourses, syncUserCourses, unenrollUserCourse };

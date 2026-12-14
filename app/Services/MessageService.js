import { Message, User } from '../Models/index.js';

/**
 * Retorna as N mensagens mais recentes de uma sala (curso).
 * @param {number} courseId
 * @param {number} limit
 * @returns {Promise<object[]>}
 */
const listRecentByCourse = async (courseId, limit = 15) => {
  const messages = await Message.findAll({
    where: { course_id: courseId },
    order: [['id', 'DESC']],
    limit,
    include: [
      {
        association: 'user',
        attributes: ['id', 'name', 'email'],
      },
    ],
  });

  return messages.map((m) => m.toJSON()).reverse();
};

export { listRecentByCourse };

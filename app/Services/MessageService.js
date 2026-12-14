import { Message, User, UserCourse } from '../Models/index.js';

/**
 * Cria uma mensagem e retorna com dados básicos do usuário (sem password).
 * Usado pelo SaveMessageJob (Yuri).
 * @param {{ courseId: number, userId: number, text: string }} param
 */
const create = async ({ courseId, userId, text }) => {
  const message = await Message.create({
    course_id: courseId,
    user_id: userId,
    text,
  });

  const full = await Message.findByPk(message.id, {
    include: [
      {
        association: 'user',
        attributes: ['id', 'name'],
      },
    ],
  });

  return full;
};

/**
 * Retorna as N mensagens mais recentes de uma sala (curso), da mais antiga para a mais nova.
 * Usado pela UltimasMensagensSalaTool (João) e pelo WebSocket (Yuri).
 * @param {number} courseId
 * @param {number} limit
 * @returns {Promise<object[]>}
 */
const listRecentByCourse = async (courseId, limit = 20) => {
  const messages = await Message.findAll({
    where: { course_id: courseId },
    order: [['id', 'DESC']],
    limit,
    include: [
      {
        association: 'user',
        attributes: ['id', 'name'],
      },
    ],
  });

  return messages.map((m) => m.toJSON()).reverse();
};

/**
 * Verifica se um usuário está matriculado em um curso.
 * Usado pelo WebSocket (Yuri) para autorizar entrada na sala.
 * @param {number} userId
 * @param {number} courseId
 * @returns {Promise<boolean>}
 */
const canUserJoinCourse = async (userId, courseId) => {
  const enrollment = await UserCourse.findOne({
    where: { user_id: userId, course_id: courseId },
  });

  return enrollment !== null;
};

export { create, listRecentByCourse, canUserJoinCourse };

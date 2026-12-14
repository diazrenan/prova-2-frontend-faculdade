import { Message, User, UserCourse } from "../Models/index.js";

/**
 * Creates a message and returns it with basic user data (no password).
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
        model: User,
        attributes: ["id", "name"],
      },
    ],
  });

  return full;
};

/**
 * Returns the last `limit` messages for a course, newest first, with user data (no password).
 * @param {number} courseId
 * @param {number} limit
 */
const listRecentByCourse = async (courseId, limit = 20) => {
  const messages = await Message.findAll({
    where: { course_id: courseId },
    order: [["createdAt", "DESC"]],
    limit,
    include: [
      {
        model: User,
        attributes: ["id", "name"],
      },
    ],
  });

  return messages;
};

/**
 * Checks whether a user is enrolled in a course.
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

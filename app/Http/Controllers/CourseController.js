import * as CourseService from '../../Services/CourseService.js';

const index = async (request, response, next) => {
  try {
    const page = Number(request.query.page ?? 1);
    const limit = Number(request.query.limit ?? 10);

    const { data, cacheStatus } = await CourseService.listPaginated(page, limit);

    response.set('X-Cache', cacheStatus);
    return response.status(200).json(data);
  } catch (error) {
    return next(error);
  }
};

const store = async (request, response, next) => {
  try {
    const course = await CourseService.create(request.body);
    return response.status(201).json(course);
  } catch (error) {
    return next(error);
  }
};

const update = async (request, response, next) => {
  try {
    const course = await CourseService.update(Number(request.params.id), request.body);
    return response.status(200).json(course);
  } catch (error) {
    return next(error);
  }
};

const destroy = async (request, response, next) => {
  try {
    await CourseService.remove(Number(request.params.id));
    return response.status(204).send();
  } catch (error) {
    return next(error);
  }
};

const myCourses = async (request, response, next) => {
  try {
    const courses = await CourseService.listUserCourses(request.userId);
    return response.status(200).json(courses);
  } catch (error) {
    return next(error);
  }
};

const enroll = async (request, response, next) => {
  try {
    const ids = request.body.courseIds ?? request.body.courseId;
    await CourseService.syncUserCourses(request.userId, ids);
    return response.status(200).json({ message: 'Matrícula(s) sincronizada(s) com sucesso.' });
  } catch (error) {
    return next(error);
  }
};

const unenroll = async (request, response, next) => {
  try {
    await CourseService.unenrollUserCourse(request.userId, Number(request.params.id));
    return response.status(204).send();
  } catch (error) {
    return next(error);
  }
};

export { index, store, update, destroy, myCourses, enroll, unenroll };

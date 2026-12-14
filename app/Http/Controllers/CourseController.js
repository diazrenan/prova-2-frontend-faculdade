import * as CourseService from '../../Services/CourseService.js';

const index = async (request, response) => {
  const page = Number(request.query.page ?? 1);
  const limit = Number(request.query.limit ?? 10);

  const { data, cacheStatus } = await CourseService.listPaginated(page, limit);

  response.set('X-Cache', cacheStatus);
  response.status(200).json(data);
};

const store = async (request, response) => {
  const course = await CourseService.create(request.body);
  response.status(201).json(course);
};

const update = async (request, response) => {
  const course = await CourseService.update(Number(request.params.id), request.body);
  response.status(200).json(course);
};

const destroy = async (request, response) => {
  await CourseService.remove(Number(request.params.id));
  response.status(204).send();
};

const myCourses = async (request, response) => {
  const courses = await CourseService.listUserCourses(request.userId);
  response.status(200).json(courses);
};

const enroll = async (request, response) => {
  const ids = request.body.courseIds ?? request.body.courseId;
  await CourseService.syncUserCourses(request.userId, ids);
  response.status(200).json({ message: 'Matrícula(s) sincronizada(s) com sucesso.' });
};

const unenroll = async (request, response) => {
  await CourseService.unenrollUserCourse(request.userId, Number(request.params.id));
  response.status(204).send();
};

export { index, store, update, destroy, myCourses, enroll, unenroll };

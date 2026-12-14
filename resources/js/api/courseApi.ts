import clientApi from './clientApi.js';
import createCrudApi from './createCrudApi.js';
import type { Course, CourseCreate, CourseUpdate } from '../types/models.js';

export const courseApi = createCrudApi<Course, CourseCreate, CourseUpdate>('/courses');

export const getMyCourses = async (): Promise<Course[]> => {
  const response = await clientApi.get<Course[]>('/me/courses');
  return response.data;
};

export const syncMyCourses = async (courseIds: number[]): Promise<Course[]> => {
  const response = await clientApi.post<Course[]>('/me/courses', { courseIds });
  return response.data;
};

export const unenrollCourse = async (courseId: number): Promise<void> => {
  await clientApi.delete(`/me/courses/${courseId}`);
};

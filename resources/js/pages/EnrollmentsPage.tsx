import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';
import Header from '../components/Header.js';
import useAuthGuard from '../hooks/useAuthGuard.js';
import clientApi, { getErrorMessage } from '../api/clientApi.js';
import type { Course } from '../types/models.js';
import '../../css/app.css';

const toggleCourse = async (courseId: number, isEnrolled: boolean): Promise<void> => {
  if (isEnrolled) {
    await clientApi.delete(`/me/courses/${courseId}`);
    return;
  }
  await clientApi.post(`/me/courses/${courseId}`, {});
};

const EnrollmentsPage = () => {
  useAuthGuard();

  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [enrolledIds, setEnrolledIds] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [allRes, enrolledRes] = await Promise.all([
          clientApi.get<{ data: Course[] }>('/courses'),
          clientApi.get<Course[]>('/me/courses'),
        ]);
        setAllCourses(allRes.data.data);
        setEnrolledIds(new Set(enrolledRes.data.map((c) => c.id)));
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleToggle = async (courseId: number) => {
    setTogglingId(courseId);
    setError(null);
    const isEnrolled = enrolledIds.has(courseId);
    try {
      await toggleCourse(courseId, isEnrolled);
      setEnrolledIds((prev) => {
        const next = new Set(prev);
        if (isEnrolled) {
          next.delete(courseId);
        } else {
          next.add(courseId);
        }
        return next;
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <>
      <Header />
      <main className="page">
        <div className="container">
          <h1 className="card__title mt-4">Matrículas</h1>
          <p className="text-muted">Marque os cursos em que deseja se matricular.</p>

          {error && <p className="form__error mt-2">{error}</p>}
          {isLoading && <p className="text-muted mt-4">⏳ Carregando...</p>}
          {!isLoading && allCourses.length === 0 && (
            <p className="text-muted mt-4">Nenhum curso disponível.</p>
          )}

          <ul className="list mt-4">
            {allCourses.map((course) => {
              const isEnrolled = enrolledIds.has(course.id);
              const isToggling = togglingId === course.id;

              return (
                <li key={course.id} className="list__item">
                  <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', flex: 1 }}>
                    <input
                      type="checkbox"
                      checked={isEnrolled}
                      disabled={isToggling}
                      onChange={() => handleToggle(course.id)}
                    />
                    <div>
                      <strong>{course.name}</strong>
                      <p className="text-muted">{course.professor}</p>
                    </div>
                  </label>
                  {isToggling && <span className="text-muted" style={{ fontSize: '0.85rem' }}>Salvando...</span>}
                </li>
              );
            })}
          </ul>
        </div>
      </main>
    </>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<EnrollmentsPage />);

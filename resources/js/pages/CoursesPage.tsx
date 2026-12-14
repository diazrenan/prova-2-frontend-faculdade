import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';
import Header from '../components/Header.js';
import useAuthGuard from '../hooks/useAuthGuard.js';
import clientApi, { getErrorMessage } from '../api/clientApi.js';
import type { Course, CourseCreate } from '../types/models.js';
import '../../css/app.css';

const EMPTY_FORM: CourseCreate = { name: '', professor: '' };

const CoursesPage = () => {
  useAuthGuard();

  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<CourseCreate>(EMPTY_FORM);
  const [editId, setEditId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCourses = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await clientApi.get<{ data: Course[] }>('/courses');
      setCourses(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchCourses(); }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const isEditing = editId !== null;
      if (isEditing) {
        await clientApi.put(`/courses/${editId}`, form);
      } else {
        await clientApi.post('/courses', form);
      }
      setForm(EMPTY_FORM);
      setEditId(null);
      await fetchCourses();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (course: Course) => {
    setEditId(course.id);
    setForm({ name: course.name, professor: course.professor });
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      await clientApi.delete(`/courses/${id}`);
      await fetchCourses();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleCancel = () => { setEditId(null); setForm(EMPTY_FORM); };

  return (
    <>
      <Header />
      <main className="page">
        <div className="container">
          <h1 className="card__title mt-4">Cursos</h1>

          <div className="card mt-4">
            <h2 className="card__title">{editId !== null ? 'Editar Curso' : 'Novo Curso'}</h2>
            <form onSubmit={handleSubmit} className="form mt-2">
              <div className="form__group">
                <label className="form__label">Nome</label>
                <input name="name" className="form__input" placeholder="Nome do curso" value={form.name} onChange={handleChange} required />
              </div>
              <div className="form__group">
                <label className="form__label">Professor</label>
                <input name="professor" className="form__input" placeholder="Nome do professor" value={form.professor} onChange={handleChange} required />
              </div>
              {error && <p className="form__error">{error}</p>}
              <div className="form__actions">
                <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Salvando...' : editId !== null ? 'Atualizar' : 'Criar'}
                </button>
                {editId !== null && (
                  <button type="button" className="btn btn--ghost" onClick={handleCancel}>Cancelar</button>
                )}
              </div>
            </form>
          </div>

          {isLoading && <p className="text-muted mt-4">⏳ Carregando...</p>}
          {!isLoading && courses.length === 0 && <p className="text-muted mt-4">Nenhum curso cadastrado.</p>}

          <ul className="list mt-4">
            {courses.map((course) => (
              <li key={course.id} className="list__item">
                <div>
                  <strong>{course.name}</strong>
                  <p className="text-muted">{course.professor}</p>
                </div>
                <div className="list__actions">
                  <button className="btn btn--ghost btn--sm" onClick={() => handleEdit(course)}>Editar</button>
                  <button className="btn btn--danger btn--sm" onClick={() => handleDelete(course.id)}>Excluir</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<CoursesPage />);

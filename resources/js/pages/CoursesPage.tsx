import React, { useEffect, useState } from "react";
import Header from "../components/Header";
import StatusMessage from "../components/StatusMessage";
import { createCrudApi } from "../lib/crudApi";

interface Course {
  id: number;
  name: string;
  description: string;
}

const coursesApi = createCrudApi<Course>("/courses");
const EMPTY_FORM = { name: "", description: "" };

const CoursesPage: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCourses = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await coursesApi.list();
      setCourses(data);
    } catch {
      setError("Não foi possível carregar os cursos.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const isEditing = editId !== null;
      if (isEditing) {
        await coursesApi.update(editId, form);
      } else {
        await coursesApi.create(form);
      }
      setForm(EMPTY_FORM);
      setEditId(null);
      await fetchCourses();
    } catch {
      setError("Erro ao salvar curso.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (course: Course) => {
    setEditId(course.id);
    setForm({ name: course.name, description: course.description });
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      await coursesApi.remove(id);
      await fetchCourses();
    } catch {
      setError("Erro ao excluir curso.");
    }
  };

  const handleCancelEdit = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
  };

  return (
    <div>
      <Header />
      <main style={styles.main}>
        <h1>Cursos</h1>

        <form onSubmit={handleSubmit} style={styles.form}>
          <h2>{editId !== null ? "Editar Curso" : "Novo Curso"}</h2>
          <input
            name="name"
            placeholder="Nome do curso"
            value={form.name}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <textarea
            name="description"
            placeholder="Descrição"
            value={form.description}
            onChange={handleChange}
            rows={3}
            style={{ ...styles.input, resize: "vertical" }}
          />
          <div style={{ display: "flex", gap: "8px" }}>
            <button type="submit" disabled={isSubmitting} style={styles.btn}>
              {isSubmitting ? "Salvando..." : editId !== null ? "Atualizar" : "Criar"}
            </button>
            {editId !== null && (
              <button type="button" onClick={handleCancelEdit} style={styles.btnSecondary}>
                Cancelar
              </button>
            )}
          </div>
        </form>

        <StatusMessage isLoading={isLoading} error={error} />

        {!isLoading && !error && courses.length === 0 && (
          <p style={{ color: "#64748b" }}>Nenhum curso cadastrado.</p>
        )}

        <ul style={styles.list}>
          {courses.map((course) => (
            <li key={course.id} style={styles.card}>
              <div>
                <strong>{course.name}</strong>
                <p style={{ margin: "4px 0", color: "#475569" }}>{course.description}</p>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button onClick={() => handleEdit(course)} style={styles.btnSmall}>
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(course.id)}
                  style={{ ...styles.btnSmall, background: "#ef4444" }}
                >
                  Excluir
                </button>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  main: { maxWidth: 640, margin: "32px auto", padding: "0 16px" },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    marginBottom: "32px",
    background: "#f1f5f9",
    padding: "20px",
    borderRadius: "8px",
  },
  input: { padding: "8px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "1rem" },
  btn: { padding: "8px 20px", background: "#2563eb", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" },
  btnSecondary: { padding: "8px 20px", background: "#64748b", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" },
  btnSmall: { padding: "4px 12px", background: "#2563eb", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "0.85rem" },
  list: { listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: "12px" },
  card: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" },
};

export default CoursesPage;

import React, { useEffect, useState } from "react";
import Header from "../components/Header";
import StatusMessage from "../components/StatusMessage";
import { clientApi } from "../lib/clientApi";

interface Course {
  id: number;
  name: string;
  description: string;
}

const toggleCourse = async (
  courseId: number,
  isEnrolled: boolean
): Promise<void> => {
  if (isEnrolled) {
    await clientApi.delete(`/me/courses/${courseId}`);
    return;
  }
  await clientApi.post(`/me/courses/${courseId}`, {});
};

const EnrollmentsPage: React.FC = () => {
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [enrolledIds, setEnrolledIds] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [allRes, enrolledRes] = await Promise.all([
        clientApi.get<Course[]>("/courses"),
        clientApi.get<Course[]>("/me/courses"),
      ]);
      setAllCourses(allRes.data);
      setEnrolledIds(new Set(enrolledRes.data.map((c) => c.id)));
    } catch {
      setError("Não foi possível carregar os cursos.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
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
    } catch {
      setError("Erro ao atualizar matrícula.");
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div>
      <Header />
      <main style={styles.main}>
        <h1>Matrículas</h1>
        <p style={{ color: "#475569" }}>
          Marque os cursos em que deseja se matricular.
        </p>

        <StatusMessage isLoading={isLoading} error={error} />

        {!isLoading && !error && allCourses.length === 0 && (
          <p style={{ color: "#64748b" }}>Nenhum curso disponível.</p>
        )}

        <ul style={styles.list}>
          {allCourses.map((course) => {
            const isEnrolled = enrolledIds.has(course.id);
            const isToggling = togglingId === course.id;

            return (
              <li key={course.id} style={styles.card}>
                <label style={styles.label}>
                  <input
                    type="checkbox"
                    checked={isEnrolled}
                    disabled={isToggling}
                    onChange={() => handleToggle(course.id)}
                    style={{ marginRight: "12px", width: "18px", height: "18px" }}
                  />
                  <div>
                    <strong>{course.name}</strong>
                    <p style={{ margin: "2px 0", color: "#475569", fontSize: "0.9rem" }}>
                      {course.description}
                    </p>
                  </div>
                </label>
                {isToggling && (
                  <span style={{ color: "#64748b", fontSize: "0.85rem" }}>
                    Atualizando...
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  main: { maxWidth: 640, margin: "32px auto", padding: "0 16px" },
  list: { listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: "10px", marginTop: "16px" },
  card: {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    padding: "14px 16px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: { display: "flex", alignItems: "center", cursor: "pointer", flex: 1 },
};

export default EnrollmentsPage;

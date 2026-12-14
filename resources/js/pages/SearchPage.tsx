import React, { useEffect, useState } from "react";
import Header from "../components/Header";
import StatusMessage from "../components/StatusMessage";
import { clientApi } from "../lib/clientApi";

interface UserResult {
  id: number;
  name: string;
  email: string;
}

interface SearchResponse {
  data: UserResult[];
  total: number;
  page: number;
  limit: number;
}

const SearchPage: React.FC = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<UserResult[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const isQueryEmpty = query.trim().length === 0;
    if (isQueryEmpty) {
      setResults([]);
      setTotal(0);
      setHasSearched(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      setError(null);
      setHasSearched(true);
      try {
        const { data } = await clientApi.get<SearchResponse>(
          `/search/users?q=${encodeURIComponent(query.trim())}`
        );
        setResults(data.data);
        setTotal(data.total);
      } catch {
        setError("Erro ao buscar usuários.");
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div>
      <Header />
      <main style={styles.main}>
        <h1>Busca de Usuários</h1>

        <input
          type="search"
          placeholder="Digite nome ou e-mail..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={styles.input}
          autoFocus
        />

        <StatusMessage isLoading={isLoading} error={error} />

        {!isLoading && !error && hasSearched && results.length === 0 && (
          <p style={{ color: "#64748b" }}>Nenhum usuário encontrado.</p>
        )}

        {!isLoading && results.length > 0 && (
          <p style={{ color: "#475569", fontSize: "0.9rem", marginBottom: "12px" }}>
            {total} resultado{total !== 1 ? "s" : ""} encontrado{total !== 1 ? "s" : ""}
          </p>
        )}

        <ul style={styles.list}>
          {results.map((user) => (
            <li key={user.id} style={styles.card}>
              <div>
                <strong>{user.name}</strong>
                <p style={{ margin: "2px 0", color: "#475569", fontSize: "0.9rem" }}>
                  {user.email}
                </p>
              </div>
              <span style={styles.badge}>#{user.id}</span>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  main: { maxWidth: 640, margin: "32px auto", padding: "0 16px" },
  input: {
    width: "100%",
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    fontSize: "1rem",
    marginBottom: "20px",
    boxSizing: "border-box",
  },
  list: { listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: "10px" },
  card: {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    padding: "14px 16px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  badge: {
    background: "#e2e8f0",
    color: "#64748b",
    padding: "2px 8px",
    borderRadius: "999px",
    fontSize: "0.8rem",
  },
};

export default SearchPage;

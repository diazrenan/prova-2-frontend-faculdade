import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';
import Header from '../components/Header.js';
import useAuthGuard from '../hooks/useAuthGuard.js';
import clientApi, { getErrorMessage } from '../api/clientApi.js';
import '../../css/app.css';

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
  next: number | null;
}

const SearchPage = () => {
  useAuthGuard();

  const [query, setQuery] = useState('');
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
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <>
      <Header />
      <main className="page">
        <div className="container">
          <h1 className="card__title mt-4">Buscar Usuários</h1>

          <div className="form__group mt-4">
            <input
              type="search"
              className="form__input"
              placeholder="Digite nome ou e-mail..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
          </div>

          {isLoading && <p className="text-muted mt-4">⏳ Buscando...</p>}
          {error && <p className="form__error mt-2">{error}</p>}
          {!isLoading && hasSearched && results.length === 0 && (
            <p className="text-muted mt-4">Nenhum usuário encontrado para "{query}".</p>
          )}
          {!isLoading && results.length > 0 && (
            <p className="text-muted mt-2">{total} resultado{total !== 1 ? 's' : ''} encontrado{total !== 1 ? 's' : ''}.</p>
          )}

          <ul className="list mt-2">
            {results.map((user) => (
              <li key={user.id} className="list__item">
                <div>
                  <strong>{user.name}</strong>
                  <p className="text-muted">{user.email}</p>
                </div>
                <span className="badge">#{user.id}</span>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<SearchPage />);

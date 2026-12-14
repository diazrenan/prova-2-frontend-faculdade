import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import Header from '../components/Header.js';
import useAuthGuard from '../hooks/useAuthGuard.js';
import useAxios from '../hooks/useAxios.js';
import { userApi } from '../api/userApi.js';
import type { PaginatedWithCache, User } from '../types/models.js';
import '../../css/app.css';

const UsersPage = () => {
  useAuthGuard();

  const [page, setPage] = useState(1);
  const LIMIT = 10;

  const { data, isLoading, error } = useAxios<PaginatedWithCache<User>>(
    (_signal) => userApi.list(page, LIMIT),
    [page]
  );

  const handlePrev = () => setPage((p) => Math.max(1, p - 1));
  const handleNext = () => setPage((p) => p + 1);

  return (
    <>
      <Header />
      <main className="page">
        <div className="container">
          <div className="card__header mt-4">
            <h1 className="card__title">Usuários</h1>
            {data && (
              <span className={`badge ${data.cacheStatus === 'HIT' ? 'badge-hit' : 'badge-miss'}`}>
                {data.cacheStatus}
              </span>
            )}
          </div>

          {isLoading && (
            <div className="alert alert-loading mt-4" role="status">
              Carregando usuários…
            </div>
          )}

          {error && (
            <div className="alert alert-error mt-4" role="alert">
              {error}
            </div>
          )}

          {!isLoading && !error && data && (
            <>
              <div className="table-wrap mt-4">
                <table className="table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Nome</th>
                      <th>E-mail</th>
                      <th>Foto</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.data.map((user) => (
                      <tr key={user.id}>
                        <td>{user.id}</td>
                        <td>{user.name}</td>
                        <td>{user.email}</td>
                        <td>
                          {user.picture
                            ? <img src={`/api/users/${user.id}/picture`} alt={user.name} className="avatar" />
                            : <span className="text-muted text-sm">—</span>
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="pagination">
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={handlePrev}
                  disabled={page === 1}
                >
                  ← Anterior
                </button>
                <span className="pagination__info">
                  Página {data.page} de {Math.ceil(data.total / LIMIT)} ({data.total} registros)
                </span>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={handleNext}
                  disabled={data.next === null}
                >
                  Próxima →
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<UsersPage />);

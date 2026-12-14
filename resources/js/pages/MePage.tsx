import { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import Header from '../components/Header.js';
import useAuthGuard from '../hooks/useAuthGuard.js';
import useAxios from '../hooks/useAxios.js';
import { getMe, updateMe } from '../api/meApi.js';
import { getErrorMessage } from '../api/clientApi.js';
import type { User } from '../types/models.js';
import '../../css/app.css';

const MePage = () => {
  useAuthGuard();

  const { data: user, isLoading, error } = useAxios<User>(
    (_signal) => getMe(),
    []
  );

  const nameRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setEmail(user.email);
    nameRef.current?.focus();
  }, [user]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setSaveError(null);
    setIsSuccess(false);

    try {
      await updateMe({ name, email });
      setIsSuccess(true);
    } catch (err) {
      setSaveError(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Header />
      <main className="page">
        <div className="container">
          <h1 className="card__title mt-4">Meu Perfil</h1>

          {isLoading && (
            <div className="alert alert-loading mt-4" role="status">
              Carregando perfil…
            </div>
          )}

          {error && (
            <div className="alert alert-error mt-4" role="alert">
              {error}
            </div>
          )}

          {!isLoading && !error && user && (
            <div className="card mt-4">
              {saveError && (
                <div className="alert alert-error mb-4" role="alert">
                  {saveError}
                </div>
              )}

              {isSuccess && (
                <div className="alert alert-success mb-4" role="status">
                  Perfil atualizado com sucesso!
                </div>
              )}

              <form className="form" onSubmit={handleSubmit} noValidate>
                <div className="form__group">
                  <label className="form__label" htmlFor="name">Nome</label>
                  <input
                    id="name"
                    type="text"
                    className="form__input"
                    value={name}
                    ref={nameRef}
                    onChange={(e) => setName(e.target.value)}
                    required
                    autoComplete="name"
                  />
                </div>

                <div className="form__group">
                  <label className="form__label" htmlFor="email">E-mail</label>
                  <input
                    id="email"
                    type="email"
                    className="form__input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>

                <div className="form__group">
                  <span className="form__hint">ID: #{user.id}</span>
                </div>

                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={isSaving}
                >
                  {isSaving ? 'Salvando…' : 'Salvar alterações'}
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
    </>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<MePage />);

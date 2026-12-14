import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { login, register } from '../api/authApi.js';
import { setAuthCookie } from '../utils/cookie.js';
import { getErrorMessage } from '../api/clientApi.js';
import type { UserCreate } from '../types/models.js';
import '../../css/app.css';

const LoginPage = () => {
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setError(null);
    setSuccessMessage(null);
  };

  const handleToggleMode = () => {
    resetForm();
    setIsRegisterMode((prev) => !prev);
  };

  const handleLoginSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!email.trim() || !password.trim()) {
      setError('Preencha e-mail e senha.');
      return;
    }

    setIsLoading(true);

    try {
      const data = await login(email, password);
      setAuthCookie(data.token);
      window.location.href = '/users.html';
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Preencha todos os campos.');
      return;
    }

    setIsLoading(true);

    const payload: UserCreate = { name, email, password };

    try {
      await register(payload);
      setSuccessMessage('Conta criada com sucesso! Faça login para continuar.');
      resetForm();
      setIsRegisterMode(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="page">
      <div className="container">
        <div style={{ maxWidth: 420, margin: '4rem auto' }}>
          <div className="card">
            <div className="card__header">
              <h1 className="card__title">
                {isRegisterMode ? 'Criar conta' : 'Entrar'}
              </h1>
            </div>

            {error && (
              <div className="alert alert-error mb-4" role="alert">
                {error}
              </div>
            )}

            {successMessage && (
              <div className="alert alert-success mb-4" role="status">
                {successMessage}
              </div>
            )}

            {isRegisterMode
              ? (
                <form className="form" onSubmit={handleRegisterSubmit} noValidate>
                  <div className="form__group">
                    <label className="form__label" htmlFor="reg-name">Nome</label>
                    <input
                      id="reg-name"
                      type="text"
                      className="form__input"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                      required
                    />
                  </div>

                  <div className="form__group">
                    <label className="form__label" htmlFor="reg-email">E-mail</label>
                    <input
                      id="reg-email"
                      type="email"
                      className="form__input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      required
                    />
                  </div>

                  <div className="form__group">
                    <label className="form__label" htmlFor="reg-password">Senha</label>
                    <input
                      id="reg-password"
                      type="password"
                      className="form__input"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="new-password"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn--primary btn--full"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Criando conta…' : 'Criar conta'}
                  </button>
                </form>
              )
              : (
                <form className="form" onSubmit={handleLoginSubmit} noValidate>
                  <div className="form__group">
                    <label className="form__label" htmlFor="login-email">E-mail</label>
                    <input
                      id="login-email"
                      type="email"
                      className="form__input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      required
                    />
                  </div>

                  <div className="form__group">
                    <label className="form__label" htmlFor="login-password">Senha</label>
                    <input
                      id="login-password"
                      type="password"
                      className="form__input"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn--primary btn--full"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Entrando…' : 'Entrar'}
                  </button>
                </form>
              )
            }

            <p className="text-center text-sm text-muted mt-4">
              {isRegisterMode ? 'Já tem conta?' : 'Não tem conta?'}{' '}
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={handleToggleMode}
              >
                {isRegisterMode ? 'Fazer login' : 'Criar conta'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<LoginPage />);

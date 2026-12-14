import '../../css/app.css';
import { logout } from '../api/authApi.js';
import { clearAuthCookie } from '../utils/cookie.js';

interface NavLink {
  href: string;
  label: string;
}

const NAV_LINKS: NavLink[] = [
  { href: '/users.html',       label: 'Usuários' },
  { href: '/me.html',          label: 'Meu Perfil' },
  { href: '/picture.html',     label: 'Minha Foto' },
  { href: '/addresses.html',   label: 'Endereços' },
  { href: '/courses.html',     label: 'Cursos' },
  { href: '/enrollments.html', label: 'Matrículas' },
  { href: '/search.html',      label: 'Buscar' },
  { href: '/chat.html',        label: 'Chat' },
];

const Header = () => {
  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      clearAuthCookie();
      window.location.href = '/login.html';
    }
  };

  const currentPath = window.location.pathname;

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <a href="/me.html" className="navbar__brand">
          Faculdade
        </a>

        <nav aria-label="Navegação principal">
          <ul className="navbar__links">
            {NAV_LINKS.map(({ href, label }) => {
              const isActive = currentPath === href;
              return (
                <li key={href}>
                  <a
                    href={href}
                    className={`navbar__link${isActive ? ' navbar__link--active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={handleLogout}
        >
          Sair
        </button>
      </div>
    </header>
  );
};

export default Header;

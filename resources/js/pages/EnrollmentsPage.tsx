import { createRoot } from 'react-dom/client';
import Header from '../components/Header.js';
import useAuthGuard from '../hooks/useAuthGuard.js';
import '../../css/app.css';

const EnrollmentsPage = () => {
  useAuthGuard();

  return (
    <>
      <Header />
      <main className="page">
        <div className="container">
          <h1 className="card__title mt-4">Matrículas</h1>
          <p className="text-muted mt-4">Esta tela será implementada na próxima etapa.</p>
        </div>
      </main>
    </>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<EnrollmentsPage />);

import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';
import Header from '../components/Header.js';
import useAuthGuard from '../hooks/useAuthGuard.js';
import clientApi, { getErrorMessage } from '../api/clientApi.js';
import type { Address, AddressCreate } from '../types/models.js';
import '../../css/app.css';

const EMPTY_FORM: AddressCreate = { name: '', district: '', city: '' };

const AddressesPage = () => {
  useAuthGuard();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<AddressCreate>(EMPTY_FORM);
  const [editId, setEditId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchAddresses = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await clientApi.get<Address[]>('/me/addresses');
      setAddresses(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchAddresses(); }, []);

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
        await clientApi.put(`/me/addresses/${editId}`, form);
      } else {
        await clientApi.post('/me/addresses', form);
      }
      setForm(EMPTY_FORM);
      setEditId(null);
      await fetchAddresses();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (addr: Address) => {
    setEditId(addr.id);
    setForm({ name: addr.name, district: addr.district, city: addr.city });
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      await clientApi.delete(`/me/addresses/${id}`);
      await fetchAddresses();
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
          <h1 className="card__title mt-4">Meus Endereços</h1>

          <div className="card mt-4">
            <h2 className="card__title">{editId !== null ? 'Editar Endereço' : 'Novo Endereço'}</h2>
            <form onSubmit={handleSubmit} className="form mt-2">
              <div className="form__group">
                <label className="form__label">Nome / Rua</label>
                <input name="name" className="form__input" placeholder="Ex: Rua das Flores, 123" value={form.name} onChange={handleChange} required />
              </div>
              <div className="form__group">
                <label className="form__label">Bairro</label>
                <input name="district" className="form__input" placeholder="Bairro" value={form.district} onChange={handleChange} required />
              </div>
              <div className="form__group">
                <label className="form__label">Cidade</label>
                <input name="city" className="form__input" placeholder="Cidade" value={form.city} onChange={handleChange} required />
              </div>
              {error && <p className="form__error">{error}</p>}
              <div className="form__actions">
                <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Salvando...' : editId !== null ? 'Atualizar' : 'Adicionar'}
                </button>
                {editId !== null && (
                  <button type="button" className="btn btn--ghost" onClick={handleCancel}>Cancelar</button>
                )}
              </div>
            </form>
          </div>

          {isLoading && <p className="text-muted mt-4">⏳ Carregando...</p>}
          {!isLoading && addresses.length === 0 && <p className="text-muted mt-4">Nenhum endereço cadastrado.</p>}

          <ul className="list mt-4">
            {addresses.map((addr) => (
              <li key={addr.id} className="list__item">
                <div>
                  <strong>{addr.name}</strong>
                  <p className="text-muted">{addr.district} — {addr.city}</p>
                </div>
                <div className="list__actions">
                  <button className="btn btn--ghost btn--sm" onClick={() => handleEdit(addr)}>Editar</button>
                  <button className="btn btn--danger btn--sm" onClick={() => handleDelete(addr.id)}>Excluir</button>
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
root.render(<AddressesPage />);

import React, { useEffect, useState } from "react";
import Header from "../components/Header";
import StatusMessage from "../components/StatusMessage";
import { clientApi } from "../lib/clientApi";

interface Address {
  id: number;
  street: string;
  city: string;
  state: string;
  zip: string;
}

const EMPTY_FORM = { street: "", city: "", state: "", zip: "" };

const AddressesPage: React.FC = () => {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchAddresses = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await clientApi.get<Address[]>("/me/addresses");
      setAddresses(data);
    } catch {
      setError("Não foi possível carregar os endereços.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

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
        await clientApi.post("/me/addresses", form);
      }
      setForm(EMPTY_FORM);
      setEditId(null);
      await fetchAddresses();
    } catch {
      setError("Erro ao salvar endereço.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (addr: Address) => {
    setEditId(addr.id);
    setForm({
      street: addr.street,
      city: addr.city,
      state: addr.state,
      zip: addr.zip,
    });
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      await clientApi.delete(`/me/addresses/${id}`);
      await fetchAddresses();
    } catch {
      setError("Erro ao excluir endereço.");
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
        <h1>Meus Endereços</h1>

        <form onSubmit={handleSubmit} style={styles.form}>
          <h2>{editId !== null ? "Editar Endereço" : "Novo Endereço"}</h2>
          <input
            name="street"
            placeholder="Rua"
            value={form.street}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <input
            name="city"
            placeholder="Cidade"
            value={form.city}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <input
            name="state"
            placeholder="Estado"
            value={form.state}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <input
            name="zip"
            placeholder="CEP"
            value={form.zip}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <div style={{ display: "flex", gap: "8px" }}>
            <button type="submit" disabled={isSubmitting} style={styles.btn}>
              {isSubmitting ? "Salvando..." : editId !== null ? "Atualizar" : "Adicionar"}
            </button>
            {editId !== null && (
              <button type="button" onClick={handleCancelEdit} style={styles.btnSecondary}>
                Cancelar
              </button>
            )}
          </div>
        </form>

        <StatusMessage isLoading={isLoading} error={error} />

        {!isLoading && !error && addresses.length === 0 && (
          <p style={{ color: "#64748b" }}>Nenhum endereço cadastrado.</p>
        )}

        <ul style={styles.list}>
          {addresses.map((addr) => (
            <li key={addr.id} style={styles.card}>
              <div>
                <strong>{addr.street}</strong>
                <p style={{ margin: "4px 0" }}>
                  {addr.city} — {addr.state} — {addr.zip}
                </p>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button onClick={() => handleEdit(addr)} style={styles.btnSmall}>
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(addr.id)}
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

export default AddressesPage;

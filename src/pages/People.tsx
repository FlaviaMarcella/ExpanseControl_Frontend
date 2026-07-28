import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { peopleApi } from '../api/services';
import { RELATIONSHIP_LABELS, type PeopleDto, type Relationship, type UpsertPeopleDto } from '../api/types';
import { Pagination } from '../components/Pagination';

const PAGE_SIZE = 8;

const EMPTY_FORM: UpsertPeopleDto = {
  name: '',
  lastName: '',
  dateOfBirth: '',
  relationship: 'Other',
  email: '',
  phone: '',
};

export function People() {
  const [people, setPeople] = useState<PeopleDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<UpsertPeopleDto>(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(people.length / PAGE_SIZE));

  // Se a lista encolher (ex: após excluir), garante que a página atual
  // ainda exista — senão o usuário fica "preso" numa página vazia.
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  const paginatedPeople = useMemo(
    () => people.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [people, page]
  );

  async function loadPeople() {
    setLoading(true);
    try {
      const data = await peopleApi.getAll();
      setPeople(data);
    } catch {
      setError('Não foi possível carregar as pessoas.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPeople();
  }, []);

  function startCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  }

  function startEdit(p: PeopleDto) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      lastName: p.lastName,
      dateOfBirth: p.dateOfBirth,
      relationship: p.relationship,
      email: p.email,
      phone: p.phone,
    });
    setShowForm(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      if (editingId != null) {
        await peopleApi.update(editingId, form);
      } else {
        await peopleApi.create(form);
      }
      setShowForm(false);
      await loadPeople();
    } catch {
      setError('Não foi possível salvar. Confira os dados informados.');
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Excluir esta pessoa e todas as suas transações?')) return;
    try {
      await peopleApi.remove(id);
      await loadPeople();
    } catch {
      setError('Não foi possível excluir esta pessoa.');
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.4rem' }}>Pessoas</h2>
        <button className="btn" onClick={startCreate}>
          + Nova pessoa
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {showForm && (
        <div className="card">
          <h2>{editingId != null ? 'Editar pessoa' : 'Nova pessoa'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field">
                <label>Nome</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-field">
                <label>Sobrenome</label>
                <input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
              </div>
              <div className="form-field">
                <label>Data de nascimento</label>
                <input
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                  required
                />
              </div>
              <div className="form-field">
                <label>Parentesco</label>
                <select
                  value={form.relationship}
                  onChange={(e) => setForm({ ...form, relationship: e.target.value as Relationship })}
                >
                  {Object.entries(RELATIONSHIP_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label>E-mail</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div className="form-field">
                <label>Telefone</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn" type="submit">Salvar</button>
              <button className="btn secondary" type="button" onClick={() => setShowForm(false)}>Cancelar</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        {loading ? (
          <p>Carregando...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Parentesco</th>
                <th>Idade</th>
                <th>E-mail</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {paginatedPeople.map((p) => (
                <tr key={p.id}>
                  <td>{p.name} {p.lastName}</td>
                  <td>{RELATIONSHIP_LABELS[p.relationship]}</td>
                  <td>{p.age}</td>
                  <td>{p.email}</td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    <button className="btn secondary" onClick={() => startEdit(p)}>Editar</button>
                    <button className="btn danger" onClick={() => handleDelete(p.id)}>Excluir</button>
                  </td>
                </tr>
              ))}
              {people.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    Nenhuma pessoa cadastrada ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
        {!loading && (
          <Pagination
            page={page}
            totalPages={totalPages}
            totalItems={people.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
}

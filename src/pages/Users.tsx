import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { peopleApi, usersApi } from '../api/services';
import type { PeopleDto, RegisterUserDto, UserDto } from '../api/types';
import { Pagination } from '../components/Pagination';

const PAGE_SIZE = 8;

interface FormState {
  username: string;
  password: string;
  confirmPassword: string;
  peopleId: string;
}

const EMPTY_FORM: FormState = {
  username: '',
  password: '',
  confirmPassword: '',
  peopleId: '',
};

/**
 * Gestão de usuários — tela interna, só acessível a quem já está logado.
 * Substitui o antigo cadastro público: aqui quem administra o sistema cria
 * o login de cada pessoa da família e pode revogar acesso quando quiser.
 */
export function Users() {
  const [users, setUsers] = useState<UserDto[]>([]);
  const [people, setPeople] = useState<PeopleDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(users.length / PAGE_SIZE));

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  const paginatedUsers = useMemo(
    () => users.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [users, page]
  );

  async function loadAll() {
    setLoading(true);
    try {
      const [u, p] = await Promise.all([usersApi.getAll(), peopleApi.getAll()]);
      setUsers(u);
      setPeople(p);
    } catch {
      setError('Não foi possível carregar os usuários.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function startCreate() {
    setForm(EMPTY_FORM);
    setError(null);
    setShowForm(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (form.password !== form.confirmPassword) {
      setError('As senhas não conferem.');
      return;
    }

    const dto: RegisterUserDto = {
      username: form.username,
      password: form.password,
      peopleId: form.peopleId ? Number(form.peopleId) : null,
    };

    try {
      await usersApi.create(dto);
      setShowForm(false);
      await loadAll();
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      setError(status === 400 ? 'Esse nome de usuário já está em uso.' : 'Não foi possível criar o usuário.');
    }
  }

  async function handleDelete(u: UserDto) {
    if (!confirm(`Excluir o usuário "${u.username}"? Ele perderá o acesso ao sistema.`)) return;
    setError(null);
    try {
      await usersApi.remove(u.id);
      await loadAll();
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setError(detail ?? 'Não foi possível excluir este usuário.');
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.4rem' }}>Usuários</h2>
        <button className="btn" onClick={startCreate}>
          + Novo usuário
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {showForm && (
        <div className="card">
          <h2>Novo usuário</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field">
                <label>Usuário</label>
                <input
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  required
                />
              </div>
              <div className="form-field">
                <label>Pessoa vinculada (opcional)</label>
                <select value={form.peopleId} onChange={(e) => setForm({ ...form, peopleId: e.target.value })}>
                  <option value="">Nenhuma</option>
                  {people.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} {p.lastName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label>Senha</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  minLength={6}
                  required
                />
              </div>
              <div className="form-field">
                <label>Confirmar senha</label>
                <input
                  type="password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  minLength={6}
                  required
                />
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
                <th>Usuário</th>
                <th>Pessoa vinculada</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {paginatedUsers.map((u) => (
                <tr key={u.id}>
                  <td>{u.username}</td>
                  <td>{u.people ? `${u.people.name} ${u.people.lastName}` : '—'}</td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    <button className="btn danger" onClick={() => handleDelete(u)}>Excluir</button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    Nenhum usuário cadastrado ainda.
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
            totalItems={users.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
}

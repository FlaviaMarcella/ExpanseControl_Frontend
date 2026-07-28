import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { peopleApi, transactionApi } from '../api/services';
import {
  TRANSACTION_TYPE_LABELS,
  type PeopleDto,
  type TransactionDto,
  type TypeTransaction,
  type UpsertTransactionDto,
} from '../api/types';
import { Pagination } from '../components/Pagination';

const PAGE_SIZE = 8;

interface FormState {
  description: string;
  amount: string;
  date: string;
  type: TypeTransaction;
  peopleId: string;
}

const EMPTY_FORM: FormState = {
  description: '',
  amount: '',
  date: new Date().toISOString().slice(0, 10),
  type: 'Expense',
  peopleId: '',
};

export function Transactions() {
  const [transactions, setTransactions] = useState<TransactionDto[]>([]);
  const [people, setPeople] = useState<PeopleDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(transactions.length / PAGE_SIZE));

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  const paginatedTransactions = useMemo(
    () => transactions.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [transactions, page]
  );

  async function loadAll() {
    setLoading(true);
    try {
      const [t, p] = await Promise.all([transactionApi.getAll(), peopleApi.getAll()]);
      setTransactions(t);
      setPeople(p);
    } catch {
      setError('Não foi possível carregar as transações.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function startCreate() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, peopleId: people[0] ? String(people[0].id) : '' });
    setShowForm(true);
  }

  function startEdit(t: TransactionDto) {
    setEditingId(t.id);
    setForm({
      description: t.description,
      amount: String(t.amount),
      date: t.date,
      type: t.type,
      peopleId: String(t.people.id),
    });
    setShowForm(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const selectedPeople = people.find((p) => p.id === Number(form.peopleId));

    if (!selectedPeople) {
      setError('Pessoa inválida.');
      return;
    }

    const dto: UpsertTransactionDto = {
      description: form.description,
      amount: Number(form.amount),
      date: form.date,
      type: form.type,
      people: selectedPeople,
    };

    try {
      if (editingId != null) {
        await transactionApi.update(editingId, dto);
      } else {
        await transactionApi.create(dto);
      }
      setShowForm(false);
      await loadAll();
    } catch {
      setError('Não foi possível salvar a transação. Confira os dados informados.');
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Excluir esta transação?')) return;
    try {
      await transactionApi.remove(id);
      await loadAll();
    } catch {
      setError('Não foi possível excluir esta transação.');
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.4rem' }}>Transações</h2>
        <button className="btn" onClick={startCreate} disabled={people.length === 0}>
          + Nova transação
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {people.length === 0 && !loading && (
        <div className="error-banner">Cadastre uma pessoa antes de lançar transações.</div>
      )}

      {showForm && (
        <div className="card">
          <h2>{editingId != null ? 'Editar transação' : 'Nova transação'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field">
                <label>Descrição</label>
                <input
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                />
              </div>
              <div className="form-field">
                <label>Valor (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  required
                />
              </div>
              <div className="form-field">
                <label>Data</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
                />
              </div>
              <div className="form-field">
                <label>Tipo</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as TypeTransaction })}>
                  {Object.entries(TRANSACTION_TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label>Pessoa</label>
                <select value={form.peopleId} onChange={(e) => setForm({ ...form, peopleId: e.target.value })}>
                  {people.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} {p.lastName}
                    </option>
                  ))}
                </select>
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
                <th>Data</th>
                <th>Descrição</th>
                <th>Pessoa</th>
                <th>Tipo</th>
                <th>Valor</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {paginatedTransactions.map((t) => (
                <tr key={t.id}>
                  <td>{new Date(t.date).toLocaleDateString('pt-BR')}</td>
                  <td>{t.description}</td>
                  <td>{t.people.name} {t.people.lastName}</td>
                  <td>
                    <span className={`tag ${t.type === 'Receive' ? 'income' : 'expense'}`}>
                      {TRANSACTION_TYPE_LABELS[t.type]}
                    </span>
                  </td>
                  <td>
                    {t.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    <button className="btn secondary" onClick={() => startEdit(t)}>Editar</button>
                    <button className="btn danger" onClick={() => handleDelete(t.id)}>Excluir</button>
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    Nenhuma transação lançada ainda.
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
            totalItems={transactions.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
}

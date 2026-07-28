import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { peopleApi, transactionApi } from '../api/services';
import type { PeopleDto, TransactionDto } from '../api/types';

const CURRENCY = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const COLOR_INCOME = '#2f6f52';
const COLOR_EXPENSE = '#9c4a35';

export function Dashboard() {
  const [transactions, setTransactions] = useState<TransactionDto[]>([]);
  const [people, setPeople] = useState<PeopleDto[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtros: período (data inicial/final) e pessoa. Tudo aplicado no
  // navegador em cima da lista já carregada — a API não tem endpoint
  // de filtro ainda (ver "Próximos passos" do README).
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [peopleId, setPeopleId] = useState('');

  useEffect(() => {
    Promise.all([transactionApi.getAll(), peopleApi.getAll()])
      .then(([t, p]) => {
        setTransactions(t);
        setPeople(p);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (dateFrom && t.date < dateFrom) return false;
      if (dateTo && t.date > dateTo) return false;
      if (peopleId && String(t.people.id) !== peopleId) return false;
      return true;
    });
  }, [transactions, dateFrom, dateTo, peopleId]);

  function clearFilters() {
    setDateFrom('');
    setDateTo('');
    setPeopleId('');
  }

  const hasActiveFilters = dateFrom !== '' || dateTo !== '' || peopleId !== '';

  // useMemo evita recalcular esses agregados a cada renderização —
  // só refaz a conta quando a lista filtrada de fato muda.
  const totals = useMemo(() => {
    const income = filteredTransactions.filter((t) => t.type === 'Receive').reduce((sum, t) => sum + t.amount, 0);
    const expense = filteredTransactions.filter((t) => t.type === 'Expense').reduce((sum, t) => sum + t.amount, 0);
    return { income, expense, balance: income - expense };
  }, [filteredTransactions]);

  const byType = useMemo(
    () => [
      { name: 'Receitas', value: totals.income, fill: COLOR_INCOME },
      { name: 'Despesas', value: totals.expense, fill: COLOR_EXPENSE },
    ],
    [totals]
  );

  const byPerson = useMemo(() => {
    const map = new Map<string, { name: string; income: number; expense: number }>();
    for (const t of filteredTransactions) {
      const key = `${t.people.name} ${t.people.lastName}`;
      const entry = map.get(key) ?? { name: key, income: 0, expense: 0 };
      if (t.type === 'Receive') entry.income += t.amount;
      else entry.expense += t.amount;
      map.set(key, entry);
    }
    return Array.from(map.values());
  }, [filteredTransactions]);

  const byMonth = useMemo(() => {
    const map = new Map<string, { month: string; income: number; expense: number }>();
    for (const t of filteredTransactions) {
      const d = new Date(t.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const entry = map.get(key) ?? { month: key, income: 0, expense: 0 };
      if (t.type === 'Receive') entry.income += t.amount;
      else entry.expense += t.amount;
      map.set(key, entry);
    }
    return Array.from(map.values()).sort((a, b) => a.month.localeCompare(b.month));
  }, [filteredTransactions]);

  if (loading) return <p>Carregando dashboard...</p>;

  return (
    <div>
      <h2 style={{ fontSize: '1.4rem', marginBottom: 24 }}>Dashboard</h2>

      <div className="card">
        <div className="filters-row">
          <div className="form-field">
            <label>De</label>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          </div>
          <div className="form-field">
            <label>Até</label>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </div>
          <div className="form-field">
            <label>Pessoa</label>
            <select value={peopleId} onChange={(e) => setPeopleId(e.target.value)}>
              <option value="">Todas</option>
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} {p.lastName}
                </option>
              ))}
            </select>
          </div>
          {hasActiveFilters && (
            <button type="button" className="btn secondary" onClick={clearFilters}>
              Limpar filtros
            </button>
          )}
        </div>
      </div>

      <div className="totals-row">
        <div className="card">
          <div className="total-label">Saldo geral</div>
          <div className="total-figure">{CURRENCY(totals.balance)}</div>
        </div>
        <div className="card">
          <div className="total-label">Receitas</div>
          <div className="total-figure income">{CURRENCY(totals.income)}</div>
        </div>
        <div className="card">
          <div className="total-label">Despesas</div>
          <div className="total-figure expense">{CURRENCY(totals.expense)}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 24 }}>
        <div className="card">
          <h2>Receita vs. Despesa</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={byType} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80}>
                {byType.map((entry) => (
                  <Cell key={entry.name} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => CURRENCY(v)} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2>Por pessoa</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byPerson}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--rule)" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v: number) => CURRENCY(v)} />
              <Bar dataKey="income" name="Receitas" fill={COLOR_INCOME} />
              <Bar dataKey="expense" name="Despesas" fill={COLOR_EXPENSE} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h2>Evolução mensal</h2>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={byMonth}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--rule)" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v: number) => CURRENCY(v)} />
            <Line type="monotone" dataKey="income" name="Receitas" stroke={COLOR_INCOME} strokeWidth={2} />
            <Line type="monotone" dataKey="expense" name="Despesas" stroke={COLOR_EXPENSE} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

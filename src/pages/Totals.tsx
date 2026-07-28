import { useEffect, useState } from 'react';
import { transactionApi } from '../api/services';
import type { TotalsResponseDto } from '../api/types';

const CURRENCY = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/**
 * Consulta de totais — implementa literalmente o requisito da especificação:
 * "Deverá listar todas as pessoas cadastradas, exibindo o total de receitas,
 * despesas e o saldo (receita – despesa) de cada uma. Ao final da listagem,
 * deverá ser exibido o total geral de todas as pessoas."
 *
 * Os números vêm prontos do backend (GET /api/transaction/totals), que já faz
 * a soma por pessoa e o total geral — aqui só formatamos e exibimos.
 */
export function Totals() {
  const [totals, setTotals] = useState<TotalsResponseDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    transactionApi
      .getTotals()
      .then(setTotals)
      .catch(() => setError('Não foi possível carregar os totais.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2 style={{ fontSize: '1.4rem', marginBottom: 24 }}>Consulta de totais</h2>

      {error && <div className="error-banner">{error}</div>}

      <div className="card">
        {loading ? (
          <p>Carregando...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Pessoa</th>
                <th>Receitas</th>
                <th>Despesas</th>
                <th>Saldo</th>
              </tr>
            </thead>
            <tbody>
              {totals?.people.map((p) => (
                <tr key={p.peopleId}>
                  <td>{p.name}</td>
                  <td className="income">{CURRENCY(p.totalIncome)}</td>
                  <td className="expense">{CURRENCY(p.totalExpense)}</td>
                  <td className={p.balance >= 0 ? 'income' : 'expense'}>{CURRENCY(p.balance)}</td>
                </tr>
              ))}
              {totals && totals.people.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    Nenhuma pessoa cadastrada ainda.
                  </td>
                </tr>
              )}
            </tbody>
            {totals && totals.people.length > 0 && (
              <tfoot>
                <tr className="totals-footer-row">
                  <td>Total geral</td>
                  <td className="income">{CURRENCY(totals.grandTotalIncome)}</td>
                  <td className="expense">{CURRENCY(totals.grandTotalExpense)}</td>
                  <td className={totals.grandBalance >= 0 ? 'income' : 'expense'}>
                    {CURRENCY(totals.grandBalance)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        )}
      </div>
    </div>
  );
}

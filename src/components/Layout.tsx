import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/people', label: 'Pessoas' },
  { to: '/transactions', label: 'Transações' },
  { to: '/totals', label: 'Totais' },
  { to: '/users', label: 'Usuários' },
];

/**
 * Layout compartilhado por todas as páginas autenticadas: barra lateral fixa
 * + área de conteúdo. <Outlet /> troca o conteúdo conforme a rota ativa,
 * sem recriar a sidebar a cada navegação.
 */
export function Layout() {
  const { logout } = useAuth();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <h1>ExpenseControl</h1>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            {link.label}
          </NavLink>
        ))}
        <button className="logout-btn" onClick={logout}>
          Sair
        </button>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}

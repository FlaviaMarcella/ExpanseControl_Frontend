import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Equivalente a um filtro de segurança (tipo o que o [Authorize] faz no backend,
 * ou um SecurityFilterChain no Spring) — só que do lado do cliente: impede que
 * a navegação chegue nas páginas protegidas sem token válido.
 *
 * <Outlet /> renderiza a rota filha (definida no App.tsx) quando autenticado.
 */
export function ProtectedRoute() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

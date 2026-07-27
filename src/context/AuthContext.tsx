import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { authApi } from '../api/services';
import { clearToken, getToken, saveToken } from '../api/client';
import type { LoginDto } from '../api/types';

interface AuthContextValue {
  isAuthenticated: boolean;
  login: (credentials: LoginDto) => Promise<void>;
  logout: () => void;
}

// Context é o mecanismo do React para "estado global" acessível em qualquer
// componente, sem precisar passar props manualmente por toda a árvore.
// É conceitualmente parecido com um Bean de escopo de sessão no Spring,
// só que vive no navegador, não no servidor.
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => getToken() !== null);

  const login = useCallback(async (credentials: LoginDto) => {
    const { token } = await authApi.login(credentials);
    saveToken(token);
    setIsAuthenticated(true);
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setIsAuthenticated(false);
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Hook de acesso ao contexto — lança erro claro se usado fora do Provider. */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser usado dentro de um <AuthProvider>.');
  }
  return ctx;
}

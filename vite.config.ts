import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configuração padrão do Vite para React + TypeScript.
// O proxy abaixo evita problemas de CORS em desenvolvimento: toda chamada
// do frontend para "/api/…" é redirecionada para o backend ASP.NET Core.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5241',
        changeOrigin: true,
      },
    },
  },
});

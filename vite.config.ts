import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      // the refresh cookie is SameSite=Strict, so in development the API is
      // reached through the same address as the app
      proxy: {
        '/api': { target: env.API_PROXY_TARGET || 'https://smarttbiz-backend-1.onrender.com', changeOrigin: true },
      },
    },
  };
});

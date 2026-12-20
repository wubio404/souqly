import http from 'node:http';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const proxyAgent = new http.Agent({ keepAlive: false });

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:4000',
        changeOrigin: true,
        agent: proxyAgent,
      },
      '/uploads': {
        target: 'http://127.0.0.1:4000',
        changeOrigin: true,
        agent: proxyAgent,
      },
    },
  },
});

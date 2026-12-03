/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

const alias = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// La app se compila dentro del repositorio de la API (cms-api), que la sirve en "/".
// Por defecto se espera que los dos repos estén lado a lado:  carpeta/cms-api  y  carpeta/cms-frontend.
// Se puede cambiar con la variable CMS_API_DIR.  En desarrollo (npm run dev) las rutas se reenvían a la API.
const apiDir = process.env.CMS_API_DIR ?? '../cms-api';
const servidor = process.env.CMS_API_URL ?? 'http://127.0.0.1:8080';

export default defineConfig({
  plugins: [react()],
  base: '/static/app/',
  resolve: {
    alias: {
      '@core': alias('./src/core'),
      '@shared': alias('./src/shared'),
      '@dashboard': alias('./src/dashboard'),
      '@editor': alias('./src/editor'),
      '@templates': alias('./src/templates'),
    },
  },
  build: {
    outDir: `${apiDir}/src/blog_cms/static/app`,
    emptyOutDir: true,
  },
  server: {
    proxy: {
      '/api': servidor,
      '/lienzo': servidor,
      '/uploads': servidor,
      '/static/lienzo': servidor,
      '/static/sitio': servidor,
      '/static/fonts': servidor,
      '/static/vendor': servidor,
      '/docs': servidor,
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});

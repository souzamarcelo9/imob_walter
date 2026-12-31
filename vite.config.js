import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Mantém os nomes REACT_APP_* do .env antigo funcionando.
  envPrefix: ['REACT_APP_', 'VITE_'],
  server: { port: 3000 },
  build: {
    outDir: 'build',
    chunkSizeWarningLimit: 700,
    rolldownOptions: { output: { codeSplitting: { groups: [
      { name: 'firebase', test: /node_modules[\\/]@?firebase/ },
      { name: 'mui', test: /node_modules[\\/]@(mui|emotion)/ },
    ] } } },
  },
  test: { include: ['tests/*.test.js'] },
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // Forcer l'inclusion de ce paquet pour que Vite le trouve
    include: ['arabic-shaper-ts'],
    exclude: ['lucide-react'],
  },
});

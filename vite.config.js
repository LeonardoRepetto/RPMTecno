import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// vite.config.js
export default defineConfig({
  plugins: [react()],
  base: '/', // Asegúrate de que el base sea este si tu app está en la raíz del dominio

  build: {
    outDir: 'dist', // El directorio de salida es 'dist', que es el que Azure necesita
    emptyOutDir: true, // Borra el directorio dist antes de crear los nuevos archivos, asegurando que no haya archivos viejos.
  },

  server: {
    // No es obligatorio, pero esto puede ayudar si estás haciendo pruebas locales antes de desplegar en Azure
    open: true, // Abre el navegador automáticamente en la dirección local
  },
});

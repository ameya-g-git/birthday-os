import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import million from 'million/compiler';

// https://vite.dev/config/
export default defineConfig({
  plugins: [million.vite({ auto: true }), react(), tailwindcss()],
  server: {
    proxy: {
      '/playlist': {
        target: 'https://youtube.googleapis.com/youtube/v3/playlistItems',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/playlist/, ''),
      },
    },
    allowedHosts: ['b630-184-145-118-3.ngrok-free.app'],
  },
});

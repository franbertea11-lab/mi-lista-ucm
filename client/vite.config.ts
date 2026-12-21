import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Rutas relativas: funciona igual en GitHub Pages, Netlify o Cloudflare Pages.
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Mi lista del UCM',
        short_name: 'Mi UCM',
        description: 'Valora las películas y series del UCM.',
        lang: 'es',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#1a1d3a',
        theme_color: '#1a1d3a',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // Los pósters vienen de Wikipedia: se guardan en el celular la primera vez que se ven.
        runtimeCaching: [{
          urlPattern: ({ url }) => url.hostname === 'upload.wikimedia.org',
          handler: 'CacheFirst',
          options: {
            cacheName: 'posters',
            expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 365 },
            cacheableResponse: { statuses: [0, 200] },
          },
        }],
      },
    }),
  ],
});

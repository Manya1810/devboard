// Used when serving the built app with `vite preview` inside Docker (Compose / Render / Kubernetes).
// Forwards /api/* to the Go backend cleanly across both local Compose (`http://backend:8080`)
// and cloud environments like Render (`BACKEND_URL`).
const rawBackend = process.env.BACKEND_URL || 'http://backend:8080';
const backendTarget =
  rawBackend.startsWith('http://') || rawBackend.startsWith('https://')
    ? rawBackend
    : `http://${rawBackend}`;

export default {
  preview: {
    host: '0.0.0.0',
    port: Number(process.env.PORT) || 4173,
    strictPort: true,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: backendTarget,
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
};

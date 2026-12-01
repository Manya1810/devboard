// Used when serving the built app with `vite preview` inside Docker Compose or Render.
// Forwards /api to the Go backend cleanly across both local Compose (`http://backend:8080`)
// and Render Blueprint (`BACKEND_HOSTPORT` / `BACKEND_URL`).
const backendTarget =
  process.env.BACKEND_URL ||
  (process.env.BACKEND_HOSTPORT ? `http://${process.env.BACKEND_HOSTPORT}` : 'http://backend:8080');

export default {
  preview: {
    host: '0.0.0.0',
    port: Number(process.env.PORT) || 4173,
    proxy: {
      '/api': {
        target: backendTarget,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
};

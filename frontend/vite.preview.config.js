// Used when serving the built app with `vite preview` inside the Docker image.
// Forwards /api requests to the Go backend container and permits public Azure VM hostnames.
export default {
  preview: {
    host: '0.0.0.0',
    port: 4173,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: process.env.BACKEND_URL || 'http://backend:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
};

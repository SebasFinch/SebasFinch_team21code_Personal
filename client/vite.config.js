import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

<<<<<<< HEAD
export default defineConfig({
  plugins: [react()],
  server: {
  proxy: {
    '/api': {
      target: 'http://localhost:3000',
      changeOrigin: true,
    },
    '/socket.io': {
      target: 'http://localhost:3000',
      changeOrigin: true,
      ws: true,
    },
  },
},
=======
// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
>>>>>>> origin/R_Frontend_Proposal
})

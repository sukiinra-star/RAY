import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate',
    manifest: { name: 'RAYvel', short_name: 'RAYvel', theme_color: '#0d0808', background_color: '#0d0808', display: 'standalone', start_url: '/' }
  })],
})

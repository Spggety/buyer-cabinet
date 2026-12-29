import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Относительный base: сборка работает и в корне домена, и в подпапке GitHub Pages.
export default defineConfig({ base: './', plugins: [react()] })

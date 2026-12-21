// SPDX-License-Identifier: MPL-2.0
import { defineConfig } from 'vite'
import solid from '@solidjs/vite-plugin'

export default defineConfig({
  plugins: [solid()],
  // The offline editions under release/ can each contain the entire album.
  // Scan the application entry only, even after a local packaging run.
  optimizeDeps: { entries: ['index.html'] },
  build: { target: 'es2022' },
})

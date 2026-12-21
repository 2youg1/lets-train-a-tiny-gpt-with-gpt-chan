// SPDX-License-Identifier: MPL-2.0
import { defineConfig } from 'vite'
import solid from '@solidjs/vite-plugin'
export default defineConfig({ plugins: [solid()], build: { target: 'es2022' } })

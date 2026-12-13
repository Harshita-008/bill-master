import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// which shop to build for, see customers/README.md
const customer = process.env.BILLMASTER_CUSTOMER || 'base'
const customerFolder = path.resolve('customers', customer)
const settings = JSON.parse(fs.readFileSync(path.join(customerFolder, 'customer.json'), 'utf8'))
const theme = settings.theme
const noLogo = path.resolve('src/config/no-logo.js')
const logo = theme?.logo ? path.join(customerFolder, theme.logo) : noLogo
const wordmark = settings.wordmark ? path.join(customerFolder, settings.wordmark) : noLogo

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  esbuild: {
    jsx: 'automatic',
  },
  base: './',
  // own cache per shop, so two shops open together do not break each other
  cacheDir: customer === 'base' ? 'node_modules/.vite' : `node_modules/.vite-${customer}`,
  server: {
    port: settings.devPort || 5173,
    strictPort: true,
  },
  resolve: {
    alias: {
      '@customer': path.join(customerFolder, 'customer.json'),
      '@customer-logo': logo,
      '@customer-wordmark': wordmark,
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
  },
})

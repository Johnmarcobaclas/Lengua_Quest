import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
  // 2. Set 'base' to '/'
  // This ensures Vercel serves assets from the root,
  // './' can cause broken links in production.
  base: '/',
  
  // Define global constants
  define: {
    // Make environment variables available to the client
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development'),
  },
  
  // Development server configuration
  server: {
    port: 3000,
    open: true, // Automatically open the app in the browser
    host: true, // Allow external connections
  },
  
  // Build configuration
  build: {
    outDir: 'dist',
    assetsDir: 'assets',

    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),

        admin_dashboard: resolve(__dirname, 'views/admin_dashboard.html'),
        admin_leaderboard: resolve(__dirname, 'views/admin_leaderboard.html'),
        admin_playerProgress: resolve(__dirname, 'views/admin_playerProgress.html'),
        checkout: resolve(__dirname, 'views/checkout.html'),
        dashboard: resolve(__dirname, 'views/dashboard.html'),
        gameCurrency: resolve(__dirname, 'views/gameCurrency.html'),
        login: resolve(__dirname, 'views/login.html'),
        register: resolve(__dirname, 'views/register.html'),
        return: resolve(__dirname, 'views/return.html'),
      },
    },
    
    // Vite uses 'esbuild' and disables sourcemaps for production by default.
  },
  
  // Plugin configuration
  plugins: [],
  
  // Environment variables configuration
  envPrefix: 'VITE_', // Only expose env vars that start with VITE_
})
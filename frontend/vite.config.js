import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    // Optimize build output
    minify: 'esbuild', // Faster than terser, smaller bundles
    cssMinify: 'esbuild',
    target: 'esnext', // Modern browsers only
    cssCodeSplit: true,
    
    // Reduce chunk sizes
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-vue': ['vue', 'vue-router', 'pinia'],
          'vendor-css': ['bulma']
        },
        // Smaller file names
        chunkFileNames: 'js/[name]-[hash:8].js',
        entryFileNames: 'js/[name]-[hash:8].js',
        assetFileNames: 'assets/[name]-[hash:8].[ext]'
      }
    },
    
    // Optimize chunks
    chunkSizeWarningLimit: 500,
    
    // Source maps only in dev
    sourcemap: false,
    
    // Report compressed size
    reportCompressedSize: true
  },
  
  // Optimize dev server
  server: {
    hmr: {
      overlay: false // Reduce overhead
    }
  }
})
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    const isProduction = mode === 'production';
    const isWordPress = process.env.BUILD_TARGET === 'wordpress';
    
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
        proxy: {
          '/api': {
            target: 'http://localhost:5000',
            changeOrigin: true,
            secure: false,
          },
        },
      },
      plugins: [react()],
      define: {
        'process.env.API_KEY': JSON.stringify(isWordPress ? '' : env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(isWordPress ? '' : env.GEMINI_API_KEY),
        'process.env.WORDPRESS_API': JSON.stringify(isWordPress ? '/wp-json' : ''),
        // Backend URL for standalone deployment (can be overridden at build time)
        'import.meta.env.VITE_BACKEND_URL': JSON.stringify(env.VITE_BACKEND_URL || ''),
        'import.meta.env.VITE_BACKEND_PORT': JSON.stringify(env.VITE_BACKEND_PORT || '5000'),
      },
      build: {
        outDir: isWordPress ? 'wordpress-plugin/assets/build' : 'dist',
        emptyOutDir: true,
        rollupOptions: {
          output: {
            entryFileNames: 'js/[name].[hash].js',
            chunkFileNames: 'js/[name].[hash].js',
            assetFileNames: (assetInfo) => {
              if (assetInfo.name?.endsWith('.css')) {
                return 'css/[name].[hash][extname]';
              }
              return 'assets/[name].[hash][extname]';
            }
          }
        }
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});

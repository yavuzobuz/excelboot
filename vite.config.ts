import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');

  // HTTPS konfigürasyonu - sertifika yoksa HTTP kullan
  let httpsConfig: { key: Buffer; cert: Buffer } | boolean | undefined;

  try {
    // Yerel sertifikaları dene (öncelik)
    httpsConfig = {
      key: readFileSync('./certs/localhost-key.pem'),
      cert: readFileSync('./certs/localhost.pem'),
    };
    console.log('✅ Using local SSL certificates from ./certs/');
  } catch (e) {
    try {
      // Office add-in sertifikalarını dene
      const officeCertPath = join(homedir(), '.office-addin-dev-certs');
      httpsConfig = {
        key: readFileSync(join(officeCertPath, 'localhost.key')),
        cert: readFileSync(join(officeCertPath, 'localhost.crt')),
      };
      console.log('✅ Using Office add-in certificates from', officeCertPath);
    } catch (e2) {
      console.log('⚠️ SSL certificates not found. Using Vite built-in HTTPS.');
      httpsConfig = true; // Vite'ın built-in HTTPS'ini kullan
    }
  }

  return {
    plugins: [
      react({
        jsxImportSource: 'react',
        plugins: [],
      }),
      tailwindcss()
    ],
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('.', import.meta.url)),
      }
    },
    optimizeDeps: {
      exclude: ['@babel/core', '@babel/types', '@babel/traverse']
    },
    server: {
      // Excel manifest ile eşleşmesi için sabit port kullan
      port: 5175,
      strictPort: true,
      host: true,
      https: process.env.VITE_HTTPS === 'false' ? false : httpsConfig,
      cors: true,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
      },
      // API middleware ekleme
      middlewareMode: false,
      proxy: {
        '/api/excel-data': {
          target: 'http://localhost:5175',
          changeOrigin: true,
          configure: (proxy, _options) => {
            proxy.on('error', (err, _req, _res) => {
              console.log('proxy error', err);
            });
            proxy.on('proxyReq', (proxyReq, req, _res) => {
              console.log('Sending Request to the Target:', req.method, req.url);
            });
            proxy.on('proxyRes', (proxyRes, req, _res) => {
              console.log('Received Response from the Target:', proxyRes.statusCode, req.url);
            });
          },
        },
      }
    }
  };
});
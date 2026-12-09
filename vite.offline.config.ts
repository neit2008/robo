import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv, Plugin } from 'vite';

/**
 * Custom post-build plugin that merges the single IIFE JS bundle and CSS
 * directly into index.html so the resulting file opens cleanly over file://
 * without ES-module CORS errors on Windows / macOS.
 */
function singleFileOfflinePlugin(): Plugin {
  return {
    name: 'single-file-offline-bundle',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const htmlAsset = bundle['index.html'];
      if (!htmlAsset || htmlAsset.type !== 'asset') return;

      let html = String(htmlAsset.source);

      // Inline all CSS assets
      const cssParts: string[] = [];
      for (const [fileName, file] of Object.entries(bundle)) {
        if (file.type === 'asset' && fileName.endsWith('.css')) {
          cssParts.push(String(file.source));
          delete bundle[fileName];
        }
      }

      if (cssParts.length > 0) {
        const inlineStyle = `<style>\n${cssParts.join('\n')}\n</style>`;
        html = html.replace(/<link[^>]*rel=["']stylesheet["'][^>]*>/gi, '');
        html = html.replace('</head>', () => `${inlineStyle}\n  </head>`);
      }

      // Inline the entry JS chunk as a classic script (compatible with file://)
      let jsCode = '';
      for (const [fileName, file] of Object.entries(bundle)) {
        if (file.type === 'chunk' && file.isEntry) {
          jsCode = file.code;
          delete bundle[fileName];
        }
      }

      if (jsCode) {
        const safeJs = jsCode.replace(/<\/script/gi, '<\\/script');
        html = html.replace(/<script[^>]*type=["']module["'][^>]*><\/script>/gi, '');
        html = html.replace('</body>', () => `  <script>\n${safeJs}\n    </script>\n  </body>`);
      }

      htmlAsset.source = html;
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    base: './',
    publicDir: false,
    plugins: [react(), tailwindcss(), singleFileOfflinePlugin()],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY || ''),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      outDir: 'dist_offline',
      emptyOutDir: true,
      assetsInlineLimit: 100 * 1024 * 1024,
      cssCodeSplit: false,
      modulePreload: false,
      rollupOptions: {
        output: {
          format: 'iife',
          inlineDynamicImports: true,
        },
      },
    },
  };
});

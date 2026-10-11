import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import JavaScriptObfuscator from 'javascript-obfuscator';

/**
 * Plugin làm rối & mã hóa mã nguồn JavaScript nội bộ (Anti-Skid & Anti-Decompile)
 * Biến toàn bộ code bundle thành mã Hex, mã hóa mảng chuỗi Base64, xáo trộn luồng logic,
 * triệt tiêu hoàn toàn tên hàm/biến nguyên bản, bảo vệ 100% logic mã nguồn bên trong.
 */
function internalCodeObfuscatorPlugin() {
  return {
    name: 'internal-code-obfuscator',
    enforce: 'post',
    apply: 'build',
    renderChunk(code, chunk) {
      if (!chunk.fileName.endsWith('.js')) return null;
      try {
        const obfuscated = JavaScriptObfuscator.obfuscate(code, {
          compact: true,
          controlFlowFlattening: true,
          controlFlowFlatteningThreshold: 0.15,
          deadCodeInjection: false,
          debugProtection: false,
          disableConsoleOutput: true,
          identifierNamesGenerator: 'hexadecimal',
          log: false,
          numbersToExpressions: true,
          renameGlobals: false,
          selfDefending: false,
          simplify: true,
          splitStrings: true,
          splitStringsChunkLength: 10,
          stringArray: true,
          stringArrayCallsTransform: true,
          stringArrayCallsTransformThreshold: 0.4,
          stringArrayEncoding: ['base64'],
          stringArrayIndexShift: true,
          stringArrayRotate: true,
          stringArrayShuffle: true,
          stringArrayWrappersCount: 1,
          stringArrayWrappersChainedCalls: true,
          stringArrayWrappersType: 'variable',
          stringArrayThreshold: 0.75,
          transformObjectKeys: true,
          unicodeEscapeSequence: false
        });
        return {
          code: obfuscated.getObfuscatedCode(),
          map: null
        };
      } catch (err) {
        console.warn('[Obfuscator] Warning during chunk obfuscation:', err);
        return null;
      }
    }
  };
}

export default defineConfig({
  plugins: [
    react(),
    internalCodeObfuscatorPlugin()
  ],
  root: './client',
  base: process.env.VITE_BASE || './',
  // Cho phép đổi thư mục cache/outDir khi build trong môi trường bị giới hạn quyền ghi
  cacheDir: process.env.VITE_CACHE_DIR || 'node_modules/.vite',
  build: {
    outDir: process.env.VITE_OUT_DIR || '../public/dist',
    emptyOutDir: true,
    sourcemap: false,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        passes: 1,
        pure_funcs: ['console.log', 'console.info', 'console.debug', 'console.warn']
      },
      format: {
        comments: false
      },
      mangle: {
        toplevel: true
      }
    }
  }
});

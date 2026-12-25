import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// The build is one self-contained HTML file, so it opens with a double click.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  build: { assetsInlineLimit: Number.MAX_SAFE_INTEGER },
});

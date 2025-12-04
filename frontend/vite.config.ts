import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import tsconfigPaths from 'vite-tsconfig-paths';
import mkcert from 'vite-plugin-mkcert';
import EnvironmentPlugin from 'vite-plugin-environment';

delete process.env['CommonProgramFiles(x86)'];
delete process.env['ProgramFiles(x86)'];

export default defineConfig({
  plugins: [react(), mkcert(), tailwindcss(), tsconfigPaths(), EnvironmentPlugin('all')],
});

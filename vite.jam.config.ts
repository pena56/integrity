import { defineConfig, mergeConfig } from 'vite';
import base from './vite.config';

// TODO(sprint-6): install vite-plugin-singlefile and wire it here so the itch.io
// upload is a true one-file HTML bundle (assets + JS + CSS all inlined).
export default mergeConfig(
  base,
  defineConfig({
    build: {
      // Inline almost all assets. Not a true single-file build yet.
      assetsInlineLimit: 100_000_000,
      cssCodeSplit: false,
      rollupOptions: {
        output: {
          inlineDynamicImports: true,
        },
      },
    },
  }),
);

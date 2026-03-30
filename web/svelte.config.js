import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  preprocess: vitePreprocess(),

  kit: {
    adapter: adapter({
      // Output directory — must match vite build outDir
      pages: 'build',
      assets: 'build',
      // Set to null so no 200.html fallback is generated.
      // S3 static hosting serves exact paths; use CloudFront error pages
      // if you need SPA-style client-side routing.
      fallback: null,
      precompress: false,
      strict: true,
    }),
  },
};

export default config;

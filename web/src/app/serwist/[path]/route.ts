import { createSerwistRoute } from "@serwist/turbopack";

// Serves the service worker at /serwist/sw.js. It is bundled with esbuild at
// build time, so this works with both Turbopack and webpack builds.
export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } = createSerwistRoute({
  swSrc: "src/app/sw.ts",
  // Use the esbuild package on every platform. Off Windows (e.g. on Vercel)
  // the default is esbuild-wasm, which is not installed.
  useNativeEsbuild: true,
  // The .eps logo source is never served and is too large to precache.
  globIgnores: ["**/node_modules/**/*", "public/**/*.eps"],
});

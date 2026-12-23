import { createSerwistRoute } from "@serwist/turbopack";

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } = createSerwistRoute({
  // public/offline.html is already in the generated manifest. Adding it again with
  // another revision makes the worker throw on startup, so nothing gets cached.
  // Images are cached when first viewed instead of being downloaded up front.
  globIgnores: ["public/**/*.{png,svg,txt}"],
  swSrc: "app/sw.ts",
  useNativeEsbuild: true,
});

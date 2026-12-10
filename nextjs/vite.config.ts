import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
  // This app sits inside the Astro repo. Pin TypeScript resolution to our own tsconfig so Vite never
  // walks up to ../tsconfig.json (it extends astro/tsconfigs/strict, which is not installed here).
  tsconfig: "./tsconfig.json",
  plugins: [
    vinext({
      // Static prerender of every page that can be static (home, catalog, the 28 frames, info pages).
      prerender: { routes: "*" },
    }),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
});

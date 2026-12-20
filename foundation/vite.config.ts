// @lovable.dev/vite-tanstack-config já inclui: devtools, tanstackStart, viteReact,
// tailwindcss, tsConfigPaths, nitro (só em build, preset auto-detectado — Vercel
// vence), VITE_* env injection, alias @, dedupe e sandbox detection. Não adicionar
// manualmente (plugins duplicados quebram o app) nem definir ssr.external/resolve.external.
// Config extra, se necessário: defineConfig({ vite: { ... }, tanstackStart: { ... } }).
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({});

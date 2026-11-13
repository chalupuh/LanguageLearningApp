// Minimal Vite env type for import.meta.env.DEV (tree-shaken in production builds)
interface ImportMetaEnv {
  readonly DEV: boolean;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}

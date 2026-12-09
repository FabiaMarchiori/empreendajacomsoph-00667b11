import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

const previewOrigin = process.env.CONTEXT === "deploy-preview" ? process.env.DEPLOY_PRIME_URL : undefined;
const shareImagePath = "/social-empreendaja-v2.png";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    typeof previewOrigin === "string" && /^https:\/\/deploy-preview-\d+--appempreendajacomsoph\.netlify\.app$/.test(previewOrigin) && {
      name: "preview-share-image",
      transformIndexHtml: (html: string) =>
        html.replaceAll(
          `https://app.empreendajacomsoph.com.br${shareImagePath}`,
          `${previewOrigin}${shareImagePath}`,
        ),
    },
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
}));

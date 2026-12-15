import { defineConfig, type Plugin } from "vite";
import { readFile, writeFile } from "node:fs/promises";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

const previewOrigin = process.env.CONTEXT === "deploy-preview" ? process.env.DEPLOY_PRIME_URL : undefined;
const shareImagePath = "/social-empreendaja-v2.png";

const reviewId = process.env.REVIEW_ID ?? "";
const supplierDemo = ["44", "46", "47", "48", "49", "50", "51"].includes(reviewId)
  && previewOrigin === `https://deploy-preview-${reviewId}--appempreendajacomsoph.netlify.app`;

const reviewHost = !process.env.CONTEXT && process.env.SUPPLIER_REVIEW_HOST;
const supplierReview = typeof reviewHost === "string" && /^[a-z0-9-]+--3000--preview\.chatgpt\.site$/.test(reviewHost);
const localSupplierWorkspace = supplierDemo || supplierReview;

function supplierDemoPlugin(): Plugin {
  let output: string;
  return {
    name: "supplier-demo-pr-44",
    apply: "build",
    enforce: "pre",
    configResolved(config) {
      output = path.resolve(config.root, config.build.outDir);
    },
    transformIndexHtml: {
      order: "pre",
      handler: (html) => html.replace("/src/main.tsx", "/src/preview/suppliers/main.tsx"),
    },
    resolveId(id) {
      if (id === "@/integrations/supabase/client" || id === path.resolve(__dirname, "src/integrations/supabase/client")) return path.resolve(__dirname, "src/preview/suppliers/client.ts");
      if (id === "@/components/admin/supplier-image-source" || id === "./supplier-image-source" || id === path.resolve(__dirname, "src/components/admin/supplier-image-source")) {
        return path.resolve(__dirname, "src/preview/suppliers/permission.ts");
      }
    },
    async closeBundle() {
      const headers = path.join(output, "_headers");
      const current = await readFile(headers, "utf8");
      const demoHeaders = [
        "  Content-Security-Policy: default-src 'self'; connect-src 'self' blob:; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; font-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'",
        "  X-Robots-Tag: noindex, nofollow",
      ];
      if (!current.startsWith("/*\n")) throw new Error("The demo requires the default headers rule.");
      await writeFile(headers, ["/*", ...demoHeaders, current.slice(3), "/admin/imagens-fornecedores", "  Cache-Control: no-store", ""].join("\n"));
      await writeFile(path.join(output, "_redirects"), "/.netlify/functions/* /demo-unavailable.html 404!\n/* /index.html 200\n");
      await writeFile(path.join(output, "demo-unavailable.html"), "<!doctype html><title>Demonstração isolada</title><p>Endpoint indisponível na demonstração.</p>");
      // A previously cached PWA on the preview host must stop serving old builds.
      await writeFile(path.join(output, "sw.js"), `self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith("empreendaja-shell-")) await caches.delete(key);
  }
  await self.clients.claim();
  await self.registration.unregister();
})()));
`);
    },
  };
}


// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  build: localSupplierWorkspace ? { assetsInlineLimit: 0 } : {},
  define: localSupplierWorkspace ? {
    "import.meta.env.VITE_SUPPLIER_WORKSPACE_PUBLISH": JSON.stringify(supplierDemo ? "true" : "false"),
    "import.meta.env.VITE_SUPPLIER_REVIEW_HOST": JSON.stringify(supplierReview ? reviewHost : ""),
    "import.meta.env.VITE_SUPPLIER_LOCAL_DEMO": JSON.stringify("true"),
    "import.meta.env.VITE_SUPPLIER_DEMO_HOST": JSON.stringify(supplierDemo ? `deploy-preview-${reviewId}--appempreendajacomsoph.netlify.app` : ""),
    "import.meta.env.VITE_SUPPLIER_DESIGN_REVIEW": JSON.stringify(supplierDemo && ["46", "47", "48", "49", "50", "51"].includes(reviewId)),
  } : {
    "import.meta.env.VITE_SUPPLIER_LOCAL_DEMO": JSON.stringify("false"),
    "import.meta.env.VITE_SUPPLIER_DEMO_HOST": JSON.stringify(""),
    "import.meta.env.VITE_SUPPLIER_REVIEW_HOST": JSON.stringify(""),
  },
  plugins: [
    localSupplierWorkspace && supplierDemoPlugin(),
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

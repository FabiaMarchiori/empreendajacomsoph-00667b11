import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "@/contexts/AuthContext";
import SupplierMediaAdmin from "@/pages/admin/SupplierMediaAdmin";
import bolsas from "./lista-bolsas-teste.pdf?url";
import fitness from "./lista-fitness-teste.pdf?url";
import imagem from "./imagem-teste.png?url";
import "@/index.css";
import "@/styles/official-type-preview.css";
import "./preview.css";

const manager = "/admin/imagens-fornecedores";
const previewHost = "deploy-preview-44--appempreendajacomsoph.netlify.app";
const root = createRoot(document.getElementById("root")!);

if (location.hostname === previewHost) {
  root.render(<QueryClientProvider client={new QueryClient()}>
    <AuthProvider><BrowserRouter><Toaster/>
      <Routes>
        <Route path={manager} element={<SupplierMediaAdmin importSamples={
          <div className="sw-line" role="group" aria-label="Arquivos de teste">
            <a href={bolsas} download="lista-bolsas-teste.pdf">PDF de teste · Bolsas</a>
            <a href={fitness} download="lista-fitness-teste.pdf">PDF de teste · Fitness</a>
            <a href={imagem} download="imagem-teste.png">Imagem de teste</a>
          </div>
        }/>}/>
        <Route path="*" element={<Navigate replace to={manager}/>}/>
      </Routes>
    </BrowserRouter></AuthProvider>
  </QueryClientProvider>);
} else {
  root.render(<p>Demonstração reservada ao Deploy Preview #44.</p>);
}

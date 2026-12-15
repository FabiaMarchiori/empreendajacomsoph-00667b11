import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "@/contexts/AuthContext";
import { designReviewTotals, initializeReview, privateReview } from "./data";
import { ReviewTransfer } from "./ReviewTransfer";
import SupplierMediaAdmin from "@/pages/admin/SupplierMediaAdmin";
import bolsas from "./lista-bolsas-teste.pdf?url";
import fitness from "./lista-fitness-teste.pdf?url";
import imagem from "./imagem-teste.png?url";
import "@/index.css";
import "@/styles/official-type-preview.css";
import "./preview.css";

const manager = "/admin/imagens-fornecedores";
const previewHost = privateReview ? import.meta.env.VITE_SUPPLIER_REVIEW_HOST : import.meta.env.VITE_SUPPLIER_DEMO_HOST;
const root = createRoot(document.getElementById("root")!);

function render() {
  root.render(<QueryClientProvider client={new QueryClient()}>
    <AuthProvider><BrowserRouter><Toaster/>
      <Routes>
        <Route path={manager} element={<SupplierMediaAdmin privateReview={privateReview} demoImportTotals={designReviewTotals} transfer={<ReviewTransfer/>} importSamples={privateReview ? undefined :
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
}

if (location.hostname === previewHost) {
  if (privateReview) {
    root.render(<p>Carregando o lote de conferência…</p>);
    void initializeReview().then(render, error => {
      root.render(<p role="alert">{error instanceof Error ? error.message : "Conferência indisponível."}</p>);
    });
  } else render();
} else root.render(<p>Área de teste indisponível neste domínio.</p>);

import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./supplier-directory.css";

export function SupplierDirectoryHeader({ favorites = false }: { favorites?: boolean }) {
  const navigate = useNavigate();
  return <header className="supplier-directory-header">
    <button type="button" onClick={() => navigate("/fornecedores/importadoras-25")} aria-label="Voltar para Importadoras"><ArrowLeft size={22} /></button>
    <div><h1>{favorites ? "Meus " : "Buscar "}<span>{favorites ? "Favoritos" : "Importadoras"}</span></h1>
      <p>{favorites ? "Seus fornecedores preferidos em um só lugar." : "Encontre os fornecedores que procura."}</p></div>
  </header>;
}

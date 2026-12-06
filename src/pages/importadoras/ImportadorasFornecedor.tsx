import { motion } from "framer-motion";
import {
  ArrowLeft,
  Heart,
  Instagram,
  MapPin,
  Loader2,
  ChevronRight,
  ImageOff,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useSupabaseSupplierById } from "@/hooks/useSupabaseSuppliers";
import { useSupabaseFavorites } from "@/hooks/useSupabaseFavorites";
import { cn } from "@/lib/utils";
import { SupplierLogo } from "@/components/importadoras/SupplierLogo";
import "./importadoras-fornecedor.css";

export default function ImportadorasFornecedor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toggle, isFavorite } = useSupabaseFavorites();
  const { data: supplier, isLoading, error } = useSupabaseSupplierById(id);

  if (isLoading) {
    return (
      <div className="supplier-profile-state" role="status">
        <Loader2 className="h-6 w-6 text-primary animate-spin" />
        <span>Carregando fornecedor...</span>
      </div>
    );
  }

  if (!supplier || error) {
    return (
      <div
        className="supplier-profile-state supplier-profile-state--missing"
        role="alert"
      >
        <p>Importadora não encontrada.</p>
        <button type="button" onClick={() => navigate(-1)}>
          Voltar
        </button>
      </div>
    );
  }

  const name = supplier.nome_loja || "Sem nome";
  const fav = isFavorite(supplier.id);
  const numId = supplier.id;

  const instagramHandle = supplier.Instagram_url
    ? supplier.Instagram_url.replace(
        /https?:\/\/(www\.)?instagram\.com\//i,
        "",
      ).replace(/\/$/, "")
    : null;

  return (
    <div className="supplier-profile supplier-profile--premium">
      <svg className="supplier-profile-curves" viewBox="0 0 1200 1400" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="supplier-curve-light" x1="0" x2="1" y1="1" y2="0">
            <stop stopColor="#00eaff" stopOpacity="0" />
            <stop offset=".28" stopColor="#00eaff" stopOpacity=".75" />
            <stop offset=".5" stopColor="#00eaff" stopOpacity=".2" />
            <stop offset=".82" stopColor="#59faff" stopOpacity=".95" />
            <stop offset="1" stopColor="#00c9e8" stopOpacity=".1" />
          </linearGradient>
        </defs>
        <path className="supplier-profile-curve-wash" d="M-100 240 Q180 88 430 160 T940 180 Q1140 140 1250 -90" />
        <path d="M-100 240 Q180 88 430 160 T940 180 Q1140 140 1250 -90" />
        <path d="M750 1250 Q1120 1230 1270 950" />
      </svg>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="supplier-profile-back-row"
      >
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="supplier-profile-back"
          aria-label="Voltar"
        >
          <ArrowLeft size={23} aria-hidden="true" /><span>Voltar</span>
        </button>
      </motion.div>

      <motion.header
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="supplier-profile-identity"
      >
        <div className="supplier-profile-logo-wrap">
          <div className="supplier-profile-logo">
            <SupplierLogo name={name} logo={supplier.logo_url} large />
          </div>
          <button
            type="button"
            aria-label={
              fav ? "Remover dos favoritos" : "Adicionar aos favoritos"
            }
            aria-pressed={fav}
            onClick={() => toggle(numId)}
            className="supplier-profile-favorite"
          >
            <Heart
              className={cn(
                "h-4 w-4 transition-colors",
                fav ? "fill-[#00EFFF] text-[#00EFFF]" : "text-white",
              )}
            />
          </button>
        </div>

        <div className="supplier-profile-heading">
          <h1>{name}</h1>
          <p>{supplier.categoria}</p>
        </div>
      </motion.header>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="supplier-profile-contacts"
        aria-label="Contatos do fornecedor"
      >
        {supplier.Whatsapp && (
          <a
            href={`https://wa.me/${supplier.Whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="supplier-profile-contact supplier-profile-contact--whatsapp"
            aria-label={`WhatsApp de ${name}`}
          >
            <svg className="supplier-profile-contact-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.85 11.85 0 0 0 12.04 0C5.45 0 .1 5.35.1 11.94c0 2.1.55 4.15 1.6 5.96L0 24l6.26-1.64a11.9 11.9 0 0 0 5.78 1.47h.01c6.59 0 11.95-5.35 11.95-11.94 0-3.19-1.24-6.18-3.48-8.41ZM12.05 21.8a9.86 9.86 0 0 1-5.02-1.37l-.36-.21-3.72.97.99-3.63-.24-.37a9.86 9.86 0 0 1-1.51-5.25c0-5.47 4.45-9.92 9.92-9.92a9.85 9.85 0 0 1 7.02 2.91 9.86 9.86 0 0 1 2.9 7.02c0 5.47-4.45 9.92-9.98 9.85Zm5.44-7.4c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.8-1.49-1.78-1.66-2.08-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.1 4.49.71.31 1.27.49 1.71.63.72.23 1.37.2 1.88.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35Z" /></svg>
            <span className="supplier-profile-contact-copy">
              <span className="supplier-profile-contact-title">WhatsApp</span>
              <span className="supplier-profile-contact-detail">
                {supplier.Whatsapp}
              </span>
              <span className="supplier-profile-contact-action">
                Abrir conversa
              </span>
            </span>
            <span className="supplier-profile-contact-arrow" aria-hidden="true">
              <ChevronRight size={22} />
            </span>
          </a>
        )}
        {instagramHandle && (
          <a
            href={supplier.Instagram_url!}
            target="_blank"
            rel="noopener noreferrer"
            className="supplier-profile-contact supplier-profile-contact--instagram"
            aria-label={`Instagram de ${name}`}
          >
            <Instagram
              className="supplier-profile-contact-icon"
              aria-hidden="true"
            />
            <span className="supplier-profile-contact-copy">
              <span className={cn("supplier-profile-contact-title", instagramHandle.length > 22 && "supplier-profile-handle-long")}>
                @{instagramHandle.split(/(?<=[._])/).map((part, index) => (
                  <span key={index}>{part}<wbr /></span>
                ))}
              </span>
              <span className="supplier-profile-contact-action">
                Ver página
              </span>
            </span>
            <span className="supplier-profile-contact-arrow" aria-hidden="true">
              <ChevronRight size={22} />
            </span>
          </a>
        )}
        {supplier.Endereco && (
          <a
            href={`https://maps.google.com/maps?q=${encodeURIComponent(supplier.Endereco)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="supplier-profile-contact supplier-profile-contact--map"
            aria-label={`Mapa de ${name}`}
          >
            <MapPin
              className="supplier-profile-contact-icon"
              aria-hidden="true"
            />
            <span className="supplier-profile-contact-copy">
              <span className="supplier-profile-contact-title">
                {supplier.Endereco}
              </span>
              <span className="supplier-profile-contact-action">
                Abrir mapa
              </span>
            </span>
            <span className="supplier-profile-contact-arrow" aria-hidden="true">
              <ChevronRight size={22} />
            </span>
          </a>
        )}
      </motion.div>

      {supplier.mockup_url ? (
        <motion.figure
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="supplier-profile-media"
        >
          {/* Decorative frame only: the complete original file remains unchanged. */}
          <img
            src={supplier.mockup_url}
            alt={`Imagem de ${name}`}
            loading="lazy"
          />
        </motion.figure>
      ) : (
        <div className="supplier-profile-media-empty">
          <ImageOff size={28} aria-hidden="true" />
          <p>Imagem do fornecedor indisponível.</p>
        </div>
      )}
    </div>
  );
}

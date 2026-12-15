import { officialMaterialAttributes } from "./official-identity";
import { useSupplierNameFit } from "./useSupplierNameFit";
import { Heart, Instagram, MapPin, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { SupabaseSupplier } from "@/hooks/useSupabaseSuppliers";
import { SupplierLogo } from "@/components/importadoras/SupplierLogo";
import { NewBadge } from "@/components/importadoras/NewBadge";
import type { SupplierCardTone, SupplierIllustration } from "./category-presentation";
import { supplierContactLinks } from "./supplier-contact-links";
import "./category-supplier-card.css";
import "./supplier-studio-finish.css";
import "./supplier-identity-refinement.css";

export type CategoryCardSupplier = Pick<SupabaseSupplier,
  "id" | "nome_loja" | "codigo_fornecedor" | "logo_url" | "Whatsapp" | "Instagram_url" | "Endereco"
>;

interface CategorySupplierCardProps {
  officialIndex?: number;
  supplier: CategoryCardSupplier;
  category: string;
  tone: SupplierCardTone;
  illustration?: SupplierIllustration;
  isFavorite: boolean;
  isNew: boolean;
  onToggleFavorite: (id: number) => void;
  description?: string | null;
  profileBasePath?: string;
}

export function CategorySupplierCard({ officialIndex, supplier, category, tone, illustration, isFavorite, isNew, onToggleFavorite, description, profileBasePath = "/fornecedores/importadoras-25" }: CategorySupplierCardProps) {
  const to = `${profileBasePath}/fornecedor/${supplier.id}`;
  const contacts = supplierContactLinks(supplier);
  const name = supplier.nome_loja;
  const identityRef = useSupplierNameFit(name, supplier.codigo_fornecedor);
  const contactItems = [
    { key: "whatsapp", href: contacts.whatsapp, label: "WhatsApp", icon: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.85 11.85 0 0 0 12.04 0C5.45 0 .1 5.35.1 11.94c0 2.1.55 4.15 1.6 5.96L0 24l6.26-1.64a11.9 11.9 0 0 0 5.78 1.47h.01c6.59 0 11.95-5.35 11.95-11.94 0-3.19-1.24-6.18-3.48-8.41ZM12.05 21.8a9.86 9.86 0 0 1-5.02-1.37l-.36-.21-3.72.97.99-3.63-.24-.37a9.86 9.86 0 0 1-1.51-5.25c0-5.47 4.45-9.92 9.92-9.92a9.85 9.85 0 0 1 7.02 2.91 9.86 9.86 0 0 1 2.9 7.02c0 5.47-4.45 9.92-9.98 9.85Zm5.44-7.4c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.8-1.49-1.78-1.66-2.08-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.1 4.49.71.31 1.27.49 1.71.63.72.23 1.37.2 1.88.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35Z" /></svg> },
    { key: "instagram", href: contacts.instagram, label: "Instagram", icon: <Instagram aria-hidden="true" /> },
    { key: "map", href: contacts.map, label: "Localização", icon: <MapPin aria-hidden="true" /> },
  ];
  return (
    <article {...(officialIndex === undefined ? {} : officialMaterialAttributes(officialIndex))} className="category-supplier-card" data-tone={tone} data-finish="studio" data-supplier-id={supplier.id} aria-label={name} title={name}>
      <Link to={to} className="category-supplier-card-overlay" tabIndex={-1} aria-label={`Abrir perfil de ${name}`} />
      {isNew && <NewBadge className="category-supplier-card-new" />}
      <div className="category-supplier-card-main">
        <div className="category-supplier-card-logo">
          <SupplierLogo key={supplier.logo_url ?? "missing"} name={name} logo={supplier.logo_url} />
        </div>
        <div className="category-supplier-card-identity" ref={identityRef}>
          <h2 title={name} aria-label={name}>{name.split(/(\s+)/).map((part, index) => part.trim() ? <span className="category-supplier-card-name-word" key={index}>{part}</span> : part)}</h2>
          {supplier.codigo_fornecedor && <p className="category-supplier-card-code">Cód. {supplier.codigo_fornecedor}</p>}
        </div>
        {description?.trim() && <p className="category-supplier-card-description">{description}</p>}
      </div>
      {illustration && (
        <figure className="category-supplier-card-product" data-illustration-kind={illustration.kind} data-illustration-label={illustration.label}>
          <img src={illustration.src} srcSet={`${illustration.src} 320w, ${illustration.retina} 640w`} sizes="(min-width: 1024px) 145px, (min-width: 768px) 22vw, 44vw" alt="" aria-hidden="true" loading="lazy" decoding="async" width="320" height="320" />
          <figcaption title={`Imagem ilustrativa de ${category}; não representa o estoque do fornecedor`}>Imagem ilustrativa</figcaption>
        </figure>
      )}
      <footer className="category-supplier-card-footer">
        <div className="category-supplier-card-contacts" aria-label={`Contatos de ${name}`}>
          {contactItems.map(item => item.href ? (
            <a key={item.key} href={item.href} target="_blank" rel="noopener noreferrer" className={`category-supplier-card-contact category-supplier-card-contact--${item.key}`} aria-label={`${item.label} de ${name}`} title={item.label} onClick={event => event.stopPropagation()}>{item.icon}</a>
          ) : (
            <button key={item.key} type="button" disabled className="category-supplier-card-contact" aria-label={`${item.label} não informado para ${name}`} title={`${item.label} não informado`}>{item.icon}</button>
          ))}
          <button type="button" className="category-supplier-card-contact category-supplier-card-favorite" aria-label={`${isFavorite ? "Remover" : "Adicionar"} ${name} ${isFavorite ? "dos" : "aos"} favoritos`} aria-pressed={isFavorite} onClick={event => { event.stopPropagation(); onToggleFavorite(supplier.id); }}><Heart aria-hidden="true" fill={isFavorite ? "currentColor" : "none"} /></button>
        </div>
        <Link to={to} className="category-supplier-card-action" aria-label={`Ver fornecedor ${name}`}>Ver fornecedor <ChevronRight size={15} aria-hidden="true" /></Link>
      </footer>
    </article>
  );
}

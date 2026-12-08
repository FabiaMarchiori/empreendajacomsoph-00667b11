import { SupplierNewsBanner as SupplierNews } from "@/components/importadoras/SupplierNewsBanner";
import { ArrowRight, Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { useProfile } from "@/hooks/useProfile";
import { QuickActions } from "@/components/home/QuickActions";
import { getFirstName } from "@/components/home/firstName";
import { usePlanAccess } from "@/hooks/usePlanAccess";
import { useErpAccess } from "@/hooks/useErpAccess";
import { homeApprovedAssets as homeAssets } from "@/components/home/approved-assets";
import "@/components/home/home-premium.css";
import "@/components/home/home-approved.css";
import "@/components/home/home-official.css";

const categories = [
  { title: "Fornecedores", to: "/fornecedores" },
  { title: "Estruture seu Negócio", to: "/estruture" },
  { title: "Vendas e Presença", to: "/vendas" },
  { title: "Gestão do Negócio", to: "/gestao" },
  { title: "Soph — Sua Sócia Digital", to: "/soph" },
];

const homeCards = [
  {
    title: "Central de Fornecedores",
    description: "Encontre fornecedores e oportunidades para o seu negócio.",
    to: "/fornecedores",
    toolId: "suppliers",
    tone: "navy",
    section: "home-fornecedores",
    access: "hub",
  },
  {
    title: "Abrir CNPJ / MEI",
    description: "Dê o primeiro passo para formalizar seu negócio.",
    to: "/estrutura/abrir-mei",
    toolId: "cnpj-mei",
    tone: "raspberry",
    section: "home-estrutura",
    access: "ecosystem",
  },
  {
    title: "Criar Logotipo e Identidade Visual",
    description: "Construa uma marca com a sua personalidade.",
    to: "/estrutura/logo-marca",
    toolId: "visual-identity",
    tone: "champagne",
    access: "ecosystem",
  },
  {
    title: "Registrar sua Marca",
    description: "Conheça os passos para proteger sua marca.",
    to: "/estrutura/registrar-marca",
    toolId: "brand-registration",
    mobileTone: "navy",
    tone: "blackberry",
    access: "ecosystem",
  },
  {
    title: "Criar Domínio e Site",
    description: "Prepare o endereço digital do seu negócio.",
    to: "/vendas/dominio-site",
    toolId: "domain-site",
    mobileTone: "raspberry",
    tone: "navy",
    section: "home-vendas",
    access: "ecosystem",
  },
  {
    title: "Como Vender em Marketplaces",
    description: "Explore os canais para levar seus produtos mais longe.",
    to: "/vendas/marketplaces",
    toolId: "marketplaces",
    mobileTone: "champagne",
    tone: "raspberry",
    access: "ecosystem",
  },
  {
    title: "Soph Gestão 2.0",
    description: "Organize sua operação, estoque e financeiro.",
    to: "/gestao/soph-gestao",
    toolId: "soph-gestao",
    tone: "navy",
    section: "home-gestao",
    access: "erp",
  },
  {
    title: "Sistema de Precificação",
    description: "Calcule preços para proteger a sua margem.",
    to: "/gestao/precificacao",
    toolId: "pricing",
    mobileTone: "blackberry",
    tone: "champagne",
    access: "ecosystem",
  },
  {
    title: "Conversar com a Soph IA",
    description: "Conte com a sua sócia digital para dar o próximo passo.",
    to: "/soph",
    toolId: "soph-ia",
    tone: "navy",
    section: "home-soph",
    access: "ecosystem",
  },
];

export default function HomePage() {
  const { hasEcosystemAccess, isLoading } = usePlanAccess();
  const { hasErpAccess, isLoading: erpLoading } = useErpAccess();
  const { data: profile } = useProfile();
  const firstName = getFirstName(profile?.first_name);

  return (
    <div className="home-premium home-premium--approved home-official">
      <svg width="0" height="0" aria-hidden="true" focusable="false" className="home-accent-definitions">
        <defs>
          <linearGradient id="home-satin-icon-gradient" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="24" y2="24">
            <stop offset="0%" stopColor="#ED527F" />
            <stop offset="52%" stopColor="#D4A57E" />
            <stop offset="100%" stopColor="#FAF7F3" />
          </linearGradient>
        </defs>
      </svg>
      <section className="premium-hero" aria-labelledby="home-title">
        <picture>
          <source
            media="(min-width: 768px)"
            srcSet={homeAssets.hero[0]}
            width="1916"
            height="821"
          />
          <img
            src={homeAssets.hero[1]}
            width="1916"
            height="821"
            alt="Bolsas, mochila, fone, perfume, carrinho e presentes"
            loading="eager"
            fetchPriority="high"
          />
        </picture>
        <div
          className={`premium-hero-copy${firstName && firstName.length > 20 ? " premium-hero-copy-long-name" : ""}${firstName && firstName.length > 30 ? " premium-hero-copy-very-long-name" : ""}`}
        >
          <h1 id="home-title">
            <span className="premium-hero-desktop">
              {firstName ? (
                <>
                  Olá, <strong>{firstName}!</strong>
                </>
              ) : (
                "Olá!"
              )}
            </span>
            <span className="premium-hero-mobile">
              {firstName ? <>Olá, <strong>{firstName}!</strong></> : "Olá!"}
            </span>
          </h1>
          <p className="premium-hero-desktop">
            Encontre fornecedores, ferramentas e oportunidades para transformar suas ideias em negócios reais.
          </p>
          <p className="premium-hero-mobile">
            Encontre fornecedores, ferramentas e oportunidades para transformar suas ideias em negócios reais.
          </p>
          <p className="premium-hero-mobile-compact">
            Encontre fornecedores e ferramentas para crescer.
          </p>
        </div>
      </section>

      {hasEcosystemAccess && <SupplierNews home artworkSrc={homeAssets.news} />}

      <nav className="premium-categories" aria-label="Seções da Home">
        {categories.map((category, index) => (
          <Link to={category.to} key={category.to}>
            <span className={`approved-category-circle approved-category-circle--${index}`}>
              <img
                src={homeAssets.categories[index]}
                alt=""
                width="512"
                height="512"
                loading="lazy"
              />
            </span>
            <span>{category.title}</span>
          </Link>
        ))}
      </nav>

      <h2 className="approved-tools-heading">Ferramentas para <span>impulsionar o seu negócio</span></h2>
      <section
        aria-label="Ferramentas para empreender"
        className="premium-card-grid"
      >
        {homeCards.map((card, index) => {
          // These labels reflect the existing hooks; destination guards remain authoritative.
          const loading =
            card.access === "erp" ? erpLoading : card.access !== "hub" && isLoading;
          const allowed =
            card.access === "erp" ? hasErpAccess : card.access === "hub" || hasEcosystemAccess;
          const status = loading
            ? "Verificando acesso"
            : !allowed
              ? card.access === "erp"
                ? "Módulo adicional"
                : "Ecossistema Completo"
              : "";
          return (
            <Link
              to={card.to}
              key={card.toolId}
              id={card.section}
              className="premium-tool-card"
              data-tool={card.toolId}
              data-tool-tone={card.tone}
              data-mobile-tool-tone={card.mobileTone ?? card.tone}
              aria-describedby={status ? `home-access-${index}` : undefined}
            >
              <span className="premium-tool-art" aria-hidden="true"><img
                className="premium-tool-icon"
                src={homeAssets.cards[index]}
                alt=""
                loading="lazy"
              /></span>
              <div className="premium-tool-copy">
                <h2>{card.title}</h2>
                <p>{card.description}</p>
              </div>
              {status && (
                <span className="premium-access" id={`home-access-${index}`}>
                  {!loading && <Lock size={11} aria-hidden="true" />}
                  {status}
                </span>
              )}
              <span className="premium-card-arrow" aria-hidden="true">
                <ArrowRight size={19} />
              </span>
            </Link>
          );
        })}
      </section>

      <nav className="premium-quick-actions" aria-label="Ações rápidas">
        <QuickActions />
      </nav>
    </div>
  );
}

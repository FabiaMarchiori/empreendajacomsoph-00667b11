import { isOfficialSupplierRoute } from "@/components/suppliers/official-identity";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { QuickActions } from "@/components/home/QuickActions";
import "@/components/home/home-premium.css";
import { Home, Package, TrendingUp, BarChart3, Ellipsis } from "lucide-react";

const items = [
  { title: "Início", to: "/", icon: Home },
  { title: "Fornecedores", to: "/fornecedores", icon: Package },
  { title: "Vendas", to: "/vendas", icon: TrendingUp },
  { title: "Gestão", to: "/gestao", icon: BarChart3 },
];
const moreItems = [
  { title: "Estruture seu Negócio", to: "/estruture" },
  { title: "Soph — Sua Sócia Digital", to: "/soph" },
  { title: "Meus Acessos", to: "/acessos" },
  { title: "Conta / Plano", to: "/conta" },
];
export function MobileNavigation() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const supplierIdentity = isOfficialSupplierRoute(pathname);
  const active = (to: string) =>
    to === "/"
      ? pathname === "/"
      : pathname === to || pathname.startsWith(`${to}/`);
  const moreActive =
    open ||
    moreItems.some((item) => active(item.to)) ||
    pathname.startsWith("/estrutura/");
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <nav
        className="premium-mobile-nav"
        aria-label="Navegação principal mobile"
      >
        {items.map(({ title, to, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            aria-current={!open && active(to) ? "page" : undefined}
          >
            <Icon size={26} aria-hidden="true" />
            <span>{title}</span>
          </Link>
        ))}
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-haspopup="dialog"
          data-active={moreActive}
        >
          <Ellipsis size={26} aria-hidden="true" />
          <span>Mais</span>
        </button>
      </nav>
      <SheetContent
        side="bottom"
        className={`rounded-t-3xl max-h-[85dvh] overflow-y-auto pb-[calc(24px+env(safe-area-inset-bottom))]${pathname === "/" ? " home-official-more" : supplierIdentity ? " supplier-official-more" : " official-more"}`}
      >
        <SheetHeader>
          <SheetTitle>Mais do seu EmpreendaJá</SheetTitle>
          <SheetDescription>
            Acesse as demais áreas da sua conta.
          </SheetDescription>
        </SheetHeader>
        <nav
          aria-label="Mais áreas"
          className="premium-more-links grid gap-3 mt-5"
        >
          {moreItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={active(item.to) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {item.title}
            </Link>
          ))}
        </nav>
        <nav
          aria-label="Ações rápidas no menu Mais"
          className="premium-more-quick-actions grid grid-cols-2 gap-3 mt-4 border-t border-white/10 pt-4"
        >
          <QuickActions onNavigate={() => setOpen(false)} />
        </nav>
      </SheetContent>
    </Sheet>
  );
}

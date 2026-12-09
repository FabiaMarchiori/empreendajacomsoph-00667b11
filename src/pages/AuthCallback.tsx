import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

export default function AuthCallback() {
  const navigate = useNavigate();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (active && session && (event === "SIGNED_IN" || event === "INITIAL_SESSION")) {
        navigate("/", { replace: true });
      }
    });
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (data.session) navigate("/", { replace: true });
      else if (error) setFailed(true);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, [navigate]);

  return (
    <main className="min-h-screen flex items-center justify-center p-6" style={{ background: "#081421" }}>
      <div className="flex flex-col items-center gap-3 text-center">
        {!failed && <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />}
        <p role="status" className="text-sm text-white/80">
          {failed ? "Não foi possível confirmar sua sessão." : "Autenticando…"}
        </p>
        <Link to="/login" className="text-sm text-[#F2D9C4] underline">Voltar ao login</Link>
      </div>
    </main>
  );
}

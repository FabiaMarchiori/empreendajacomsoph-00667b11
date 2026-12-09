import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

export default function LegalRegistrationConfirmation() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [adult, setAdult] = useState(false);
  const [terms, setTerms] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!adult || !terms || saving) return;
    setSaving(true); setError("");
    const { error: failed } = await supabase.rpc("record_registration_legal_choice" as never, {
      p_terms_accepted: terms,
      p_adult_18_declared: adult,
      p_marketing_opt_in: marketing,
    } as never);
    if (failed) {
      setError("Não foi possível registrar sua declaração com segurança. Tente novamente.");
      setSaving(false);
      return;
    }
    navigate("/", { replace: true });
    setSaving(false);
  }

  if (loading) return <main role="status" className="min-h-screen bg-[#081421] p-8 text-white">Verificando sessão…</main>;
  if (!user) {
    return <main className="min-h-screen bg-[#081421] p-8 text-white">
      <p>Entre na sua conta para concluir o cadastro.</p><Link to="/login" className="text-[#F2D9C4] underline">Entrar</Link>
    </main>;
  }
  return <main className="min-h-screen bg-[#081421] px-4 py-12 text-white">
    <div className="mx-auto max-w-lg rounded-2xl border border-[#D4A57E]/30 bg-[image:var(--brand-navy-finish)] p-6 shadow-xl">
      <h1 className="mb-2 text-2xl font-bold">Concluir cadastro</h1>
      <p className="mb-5 text-sm text-slate-200">
        Para começar a usar a plataforma, confirme sua maioridade e a concordância com os Termos.
        Esta etapa só é exigida dos novos cadastros que ainda não possuem o registro.
      </p>
      <form onSubmit={event => void submit(event)} className="space-y-5">
        <label className="flex items-start gap-3">
          <input type="checkbox" required checked={adult} onChange={e=>setAdult(e.target.checked)}
            className="mt-1 h-4 w-4 accent-[#E8899B]"/>
          <span>Declaro ter <strong>18 anos ou mais</strong>.</span>
        </label>
        <label className="flex items-start gap-3">
          <input type="checkbox" required checked={terms} onChange={e=>setTerms(e.target.checked)}
            className="mt-1 h-4 w-4 accent-[#E8899B]"/>
          <span>Li e concordo com os <Link className="font-semibold text-[#F2D9C4] underline" target="_blank"
            rel="noopener noreferrer" to="/termos">Termos de Uso</Link>, e estou ciente da
            <Link className="font-semibold text-[#F2D9C4] underline" to="/privacidade" target="_blank"
            rel="noopener noreferrer"> Política de Privacidade</Link>.</span>
        </label>
        <label className="flex items-start gap-3">
          <input type="checkbox" checked={marketing} onChange={e=>setMarketing(e.target.checked)}
            className="mt-1 h-4 w-4 accent-[#E8899B]"/>
          <span><strong>Opcional:</strong> autorizo o envio de e-mails com novidades e ofertas.
            Posso retirar esta autorização posteriormente.</span>
        </label>
        {error&&<p role="alert" className="rounded-lg border border-amber-300/40 p-3 text-amber-100">{error}</p>}
        <button type="submit" disabled={!adult||!terms||saving}
          className="w-full rounded-xl bg-gradient-primary-btn p-3 font-semibold text-[#081421] disabled:opacity-50">
          {saving?"Registrando…":"Confirmar e continuar"}
        </button>
      </form>
      <button type="button" onClick={()=>void signOut().then(()=>navigate("/login"))}
        className="mt-5 text-sm text-white/80 underline">Sair e usar outra conta</button>
    </div>
  </main>;
}

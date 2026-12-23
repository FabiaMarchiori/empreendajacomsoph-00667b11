import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  dismissPWAInstallInvite,
  getDeferredInstallPrompt,
  getPWAEnvironment,
  isPWAInstallInviteDismissed,
  requestPWAInstall,
  subscribeToInstallPrompt,
  wasPWAInstalledInDocument,
} from "@/lib/pwa";
import "./PWAInstallInvite.css";

const inviteDelay = 6000;

function installInstructions() {
  const { isIOS, isAndroid, isChromium } = getPWAEnvironment();
  if (isIOS) {
    return "Abra a página no Safari, toque em Compartilhar e selecione Adicionar à Tela de Início.";
  }
  if (isAndroid) {
    return "Abra o menu do navegador e escolha Instalar app ou Adicionar à tela inicial.";
  }
  if (/Edg\//.test(navigator.userAgent)) {
    return "No menu do Edge, abra Apps e escolha Instalar este site como um aplicativo.";
  }
  if (isChromium) {
    return "Use o ícone de instalação na barra de endereço ou procure Instalar página como app no menu do navegador.";
  }
  if (/Macintosh.*Version\/(?:1[7-9]|[2-9]\d)\b.*Safari\//.test(navigator.userAgent)) {
    return "No Safari, abra o menu Arquivo e escolha Adicionar ao Dock.";
  }
  return null;
}

function canShowInvite(hasInstructions = Boolean(installInstructions())) {
  const { isStandalone, isPreview } = getPWAEnvironment();
  return window.isSecureContext && !isPreview && !isStandalone
    && !wasPWAInstalledInDocument() && !isPWAInstallInviteDismissed()
    && (Boolean(getDeferredInstallPrompt()) || hasInstructions);
}

export function PWAInstallInvite() {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);
  const [instructions, setInstructions] = useState<string | null>(null);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    let timer: number | undefined;
    const displayMode = window.matchMedia("(display-mode: standalone)");
    const schedule = () => {
      window.clearTimeout(timer);
      if (!canShowInvite()) {
        setVisible(false);
        return;
      }
      // Give the native browser UI priority before showing the in-page invite.
      timer = window.setTimeout(() => setVisible(canShowInvite()), inviteDelay);
    };
    const unsubscribe = subscribeToInstallPrompt(schedule);
    displayMode.addEventListener("change", schedule);
    return () => {
      unsubscribe();
      window.clearTimeout(timer);
      displayMode.removeEventListener("change", schedule);
    };
  }, []);

  const dismiss = () => {
    dismissPWAInstallInvite();
    setVisible(false);
  };

  const install = async () => {
    if (!getDeferredInstallPrompt()) {
      setInstructions(installInstructions());
      return;
    }

    setInstalling(true);
    const outcome = await requestPWAInstall();
    setInstalling(false);
    if (outcome === "unavailable") {
      setInstructions(installInstructions() ?? "Procure a opção de instalação no menu do navegador.");
      setVisible(canShowInvite(true));
    } else {
      setVisible(false);
    }
  };

  if (!visible || /^\/obrigado\/?$/i.test(pathname)) return null;

  return (
    <aside className="pwa-install-invite" aria-labelledby="pwa-install-title">
      <div className="pwa-install-invite__intro">
        <img src="/pwa-192.png" alt="" width="52" height="52" />
        <div>
          <h2 id="pwa-install-title">Instale o EmpreendaJá com Soph</h2>
          <p>Abra a plataforma pelo ícone do aplicativo.</p>
        </div>
      </div>
      <div className="pwa-install-invite__instructions" role="status">
        {instructions}
      </div>
      <div className="pwa-install-invite__actions">
        <button type="button" onClick={() => void install()} disabled={installing} className="pwa-install-invite__primary">
          Instalar aplicativo
        </button>
        <button type="button" onClick={dismiss} className="pwa-install-invite__dismiss">
          Agora não
        </button>
      </div>
    </aside>
  );
}

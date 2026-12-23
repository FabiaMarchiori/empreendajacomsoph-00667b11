import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BeforeInstallPromptEvent } from "./pwa";

let pwa: typeof import("./pwa");
const registered: Array<[string, EventListenerOrEventListenerObject]> = [];

function makeInstallEvent() {
  let choose!: (choice: { outcome: "accepted" | "dismissed" }) => void;
  const userChoice = new Promise<{ outcome: "accepted" | "dismissed" }>((resolve) => {
    choose = resolve;
  });
  const prompt = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
  const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
    prompt,
    userChoice,
  }) as BeforeInstallPromptEvent;
  window.dispatchEvent(event);
  return { event, prompt, choose };
}

beforeEach(async () => {
  vi.resetModules();
  window.sessionStorage.clear();
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  pwa = await import("./pwa");
  const originalAdd = window.addEventListener.bind(window);
  vi.spyOn(window, "addEventListener").mockImplementation((type, listener, options) => {
    registered.push([type, listener]);
    originalAdd(type, listener, options);
  });
  pwa.initializePWA();
});

afterEach(() => {
  registered.splice(0).forEach(([type, listener]) => window.removeEventListener(type, listener));
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("PWA installation", () => {
  it("leaves the browser default enabled and retains the event for the install button", () => {
    const { event } = makeInstallEvent();
    expect(event.defaultPrevented).toBe(false);
    expect(pwa.getDeferredInstallPrompt()).toBe(event);
  });

  it("consumes a native request only once and respects dismissal", async () => {
    const { prompt, choose } = makeInstallEvent();
    const install = pwa.requestPWAInstall();
    expect(await pwa.requestPWAInstall()).toBe("unavailable");
    choose({ outcome: "dismissed" });
    expect(await install).toBe("dismissed");
    expect(prompt).toHaveBeenCalledTimes(1);
    expect(pwa.isPWAInstallInviteDismissed()).toBe(true);
  });

  it("clears the dismissal after install and allows a fresh event after uninstall", async () => {
    pwa.dismissPWAInstallInvite();
    window.dispatchEvent(new Event("appinstalled"));
    expect(pwa.wasPWAInstalledInDocument()).toBe(true);
    expect(pwa.isPWAInstallInviteDismissed()).toBe(false);
    const { event } = makeInstallEvent();
    expect(pwa.wasPWAInstalledInDocument()).toBe(false);
    expect(pwa.getDeferredInstallPrompt()).toBe(event);
  });

  it("falls back if the browser already consumed the native prompt", async () => {
    const { prompt } = makeInstallEvent();
    prompt.mockRejectedValueOnce(new Error("Already requested"));
    expect(await pwa.requestPWAInstall()).toBe("unavailable");
    expect(pwa.getDeferredInstallPrompt()).toBeNull();
  });
});

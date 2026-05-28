"use client";

import { useEffect, useMemo, useState } from "react";

import type { TelegramWebApp } from "@/types/telegram";

function setCssVar(name: string, value?: string) {
  if (!value) {
    return;
  }

  document.documentElement.style.setProperty(name, value);
}

export function useTelegram() {
  const [webApp, setWebApp] = useState<TelegramWebApp | null>(null);

  useEffect(() => {
    const app = window.Telegram?.WebApp;

    if (!app) {
      return;
    }

    app.ready();
    app.expand?.();
    setWebApp(app);

    const theme = app.themeParams;
    setCssVar("--tg-bg", theme?.bg_color);
    setCssVar("--tg-text", theme?.text_color);
    setCssVar("--tg-hint", theme?.hint_color);
    setCssVar("--tg-button", theme?.button_color);
    setCssVar("--tg-button-text", theme?.button_text_color);
    setCssVar("--tg-secondary-bg", theme?.secondary_bg_color);
  }, []);

  return useMemo(
    () => ({
      webApp,
      user: webApp?.initDataUnsafe?.user ?? null,
      isTelegram: Boolean(webApp)
    }),
    [webApp]
  );
}

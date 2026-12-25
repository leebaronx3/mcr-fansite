import { flushSync } from 'react-dom';
import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import { ui } from './content';
import { load, save } from './storage';

export type Lang = 'he' | 'en';
export type Localized = Readonly<Record<Lang, string>>;

interface LangContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (text: Localized) => string;
}

const LangContext = createContext<LangContextValue | null>(null);
const isLang = (value: unknown): value is Lang => value === 'he' || value === 'en';

function initialLang(): Lang {
  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  return isLang(fromUrl) ? fromUrl : load('lang', isLang, 'he');
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useLayoutEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
    document.title = ui.pageTitle[lang];
    save('lang', lang);
  }, [lang]);

  // Let the browser animate the switch where it can.
  const setLang = useCallback((next: Lang) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !document.startViewTransition) {
      setLangState(next);
      return;
    }
    document.startViewTransition(() => flushSync(() => setLangState(next)));
  }, []);

  const value = useMemo(() => ({ lang, setLang, t: (text: Localized) => text[lang] }), [lang, setLang]);
  return <LangContext value={value}>{children}</LangContext>;
}

export function useLang(): LangContextValue {
  const value = useContext(LangContext);
  if (!value) throw new Error('useLang must be used inside LangProvider');
  return value;
}

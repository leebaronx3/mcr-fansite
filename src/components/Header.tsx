import { useEffect, useRef } from 'react';
import { ui } from '../content';
import { useLang, type Lang } from '../i18n';

const languages: readonly { id: Lang; label: string }[] = [
  { id: 'he', label: 'עברית' },
  { id: 'en', label: 'English' },
];

const links = [
  { href: '#top', label: ui.navEras },
  { href: '#now', label: ui.navNow },
  { href: '#setlist', label: ui.navSetlist },
  { href: '#story', label: ui.navStory },
  { href: '#band', label: ui.navBand },
] as const;

export function Header() {
  const { lang, setLang, t } = useLang();
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Past the journey, the header takes its color from the section beneath it.
  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>('[data-ink]')];
    const update = () => {
      const under = sections.findLast((section) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= 40 && bottom > 40;
      });
      if (!under?.dataset.ink) return;
      const { style } = document.documentElement;
      style.setProperty('--header-ink', under.dataset.ink);
      style.setProperty('--header-bg', getComputedStyle(under).backgroundColor);
    };
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <>
      <header className="top">
        <a className="site-name" href="#top">{t(ui.siteName)}</a>
        <div className="lang" role="group" aria-label={t(ui.language)}>
          {languages.map(({ id, label }) => (
            <button key={id} type="button" lang={id} aria-pressed={lang === id} onClick={() => setLang(id)}>
              {label}
            </button>
          ))}
        </div>
        <button type="button" className="menu-button" onClick={() => dialogRef.current?.showModal()}>
          {t(ui.menuOpen)}
        </button>
      </header>
      <dialog ref={dialogRef} className="menu" aria-label={t(ui.menu)}>
        <button type="button" className="menu-close" onClick={() => dialogRef.current?.close()}>{t(ui.menuClose)}</button>
        <nav>
          {links.map(({ href, label }) => (
            <a key={href} href={href} onClick={() => dialogRef.current?.close()}>{t(label)}</a>
          ))}
        </nav>
      </dialog>
    </>
  );
}

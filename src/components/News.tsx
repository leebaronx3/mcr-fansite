import { useCallback, useRef } from 'react';
import { news, ui } from '../content';
import { useScrub } from '../hooks';
import { useLang } from '../i18n';
import { clamp, lerp } from '../stage/math';

const LAST_ALBUM = 2010;
const NEXT_ALBUM = 2027;

export function News() {
  const { t } = useLang();
  const sectionRef = useRef<HTMLElement>(null);
  const yearRef = useRef<HTMLParagraphElement>(null);

  // Scrolling counts the years between the last album and the next one.
  const onProgress = useCallback((progress: number) => {
    const year = yearRef.current;
    if (!year) return;
    const t = clamp(progress / 0.8);
    year.textContent = String(Math.round(lerp(LAST_ALBUM, NEXT_ALBUM, t)));
    year.style.setProperty('--t', String(t));
  }, []);
  useScrub(sectionRef, onProgress);

  return (
    <>
      <section id="now" ref={sectionRef} className="wait" data-ink="#16210f">
        <div className="wait-pin">
          <h2>{t(ui.waitTitle)}</h2>
          <p ref={yearRef} className="wait-year" aria-hidden="true">{LAST_ALBUM}</p>
          <p className="wait-note">{t(ui.waitNote)}</p>
        </div>
      </section>
      <section className="news" data-ink="#16210f" aria-label={t(ui.nowTitle)}>
        {news.map((item) => (
          <article key={item.source.url}>
            <h3>{t(item.title)}</h3>
            <p>{t(item.body)}</p>
            <a href={item.source.url} target="_blank" rel="noreferrer"><bdi>{item.source.label}</bdi></a>
          </article>
        ))}
      </section>
    </>
  );
}

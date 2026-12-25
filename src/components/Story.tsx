import { useCallback, useRef } from 'react';
import { story, ui } from '../content';
import { useScrub } from '../hooks';
import { useLang } from '../i18n';

export function Story() {
  const { lang, t } = useLang();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);

  // Scrolling down moves the years sideways, in the reading direction.
  const onProgress = useCallback(
    (progress: number) => {
      const track = trackRef.current;
      if (!track) return;
      const distance = Math.max(0, track.scrollWidth - window.innerWidth);
      track.style.setProperty('--shift', `${(lang === 'he' ? 1 : -1) * distance * progress}px`);
    },
    [lang],
  );
  useScrub(sectionRef, onProgress);

  return (
    <section id="story" ref={sectionRef} className="story" data-ink="#000000">
      <div className="story-pin">
        <h2>{t(ui.storyTitle)}</h2>
        <ol ref={trackRef}>
          {story.map(({ year, text }) => (
            <li key={year}>
              <span>{year}</span>
              <p>{t(text)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { eraIds, eras, ui } from '../content';
import { useLang } from '../i18n';
import { arriveAt, createStage, type Stage } from '../stage/createStage';
import { clamp, smoothstep } from '../stage/math';
import { palettes } from '../stage/palettes';
import { Scene } from './Scene';

const listenUrl = (song: string) =>
  `https://open.spotify.com/search/${encodeURIComponent(`My Chemical Romance ${song}`)}`;

/** Where the reader is: which era, and how far through it (0 to 1). */
function locate(sections: readonly HTMLElement[]) {
  const viewport = window.innerHeight;
  let era = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= 1) era = index;
  });
  const section = sections[era];
  if (!section) return { era: 0, progress: 0 };
  const rect = section.getBoundingClientRect();
  // The last era has no neighbour to scroll into, so it ends one screen earlier.
  const length = rect.height - (era === sections.length - 1 ? viewport : 0);
  return { era, progress: clamp(-rect.top / length) };
}

export function Journey() {
  const { t } = useLang();
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(0);
  const [inJourney, setInJourney] = useState(true);
  const [hasWebGL, setHasWebGL] = useState(true);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    let stage: Stage | null = null;
    try {
      stage = createStage(canvas);
    } catch {
      setHasWebGL(false);
    }

    const sections = [...root.querySelectorAll<HTMLElement>('.era')];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: 0, y: 0 };
    const pointerTarget = { x: 0, y: 0 };
    const place = locate(sections);
    let position = place.era + place.progress;
    let frame = 0;
    const startedAt = performance.now();
    let lastTick = startedAt;

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointerTarget.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.y = 1 - (event.clientY / window.innerHeight) * 2;
    };
    const observer = new ResizeObserver(() => stage?.resize(canvas.clientWidth, canvas.clientHeight));
    observer.observe(canvas);
    stage?.resize(canvas.clientWidth, canvas.clientHeight);

    const tick = () => {
      frame = requestAnimationFrame(tick);
      const visible = root.getBoundingClientRect().bottom > 0;
      setInJourney(root.getBoundingClientRect().bottom > window.innerHeight * 0.9);
      if (!visible) return;

      const now = locate(sections);
      const goal = Math.min(now.era + now.progress, sections.length - 0.0001);
      // Follow the scroll with a little weight. Jumps from the year bar cut straight there.
      const tickAt = performance.now();
      const weight = 1 - Math.exp((lastTick - tickAt) / 95);
      lastTick = tickAt;
      const gap = goal - position;
      position = reduced.matches || Math.abs(gap) > 0.7 ? goal : position + gap * weight;
      const era = Math.floor(position);
      const progress = position - era;
      const id = eraIds[era];
      if (!id) return;

      pointer.x += (pointerTarget.x - pointer.x) * 0.05;
      pointer.y += (pointerTarget.y - pointer.y) * 0.05;

      const palette = palettes[id];
      const previous = palettes[eraIds[Math.max(0, era - 1)] ?? id];
      const arrive = reduced.matches ? 1 : arriveAt(era, progress);
      const inPortal = !reduced.matches && progress > palette.portalAt;
      const style = root.style;
      style.setProperty('--bg', `color-mix(in srgb, ${palette.bg} ${arrive * 100}%, ${previous.accent})`);
      style.setProperty('--ink', palette.ink);
      style.setProperty('--deep', palette.deep);
      style.setProperty('--on-deep', palette.onDeep);
      style.setProperty('--accent', palette.accent);
      style.setProperty('--progress', String(progress));
      if (root.getBoundingClientRect().bottom > 60) {
        const top = inPortal ? palette.onAccent : arrive < 0.4 ? previous.onAccent : palette.ink;
        document.documentElement.style.setProperty('--header-ink', top);
        document.documentElement.style.setProperty('--header-bg', 'transparent');
      }
      sections.forEach((section, index) => {
        const local = index === era ? progress : -1;
        const shown = reduced.matches
          ? Number(index === era)
          : (index === 0 ? 1 : smoothstep(0.07, 0.16, local)) * (1 - smoothstep(0.42, 0.52, local)) * Number(index === era);
        section.style.setProperty('--shown', String(shown));
        section.style.setProperty('--local', String(Math.max(0, local)));
      });
      setActive(era);

      stage?.render({ era, progress, time: (performance.now() - startedAt) / 1000, pointer, still: reduced.matches });
    };
    tick();
    window.addEventListener('pointermove', onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointer);
      stage?.dispose();
    };
  }, []);

  const goTo = (index: number) => {
    const section = rootRef.current?.querySelectorAll<HTMLElement>('.era')[index];
    if (!section) return;
    // Land where the text is fully on screen, past the color change.
    const offset = index === 0 ? 0 : section.offsetHeight * 0.2;
    window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY + offset, behavior: 'instant' });
  };

  const activeId = eraIds[active] ?? 'bullets';

  return (
    <div ref={rootRef} id="top" className="journey">
      <div className="stage-track" aria-hidden="true">
        <div className="stage">
          {hasWebGL ? <canvas ref={canvasRef} /> : <Scene era={activeId} />}
        </div>
      </div>

      {eras.map((era, index) => (
        <section key={era.id} id={`era-${era.year}`} className="era">
          <div className="era-back">
            {index === 0 ? (
              <h1 lang="en" dir="ltr">
                {['My Chemical', 'Romance'].map((line, row) => (
                  <span key={line} className="line" style={{ '--row': row } as CSSProperties}><span>{line}</span></span>
                ))}
              </h1>
            ) : (
              <p className="era-year" aria-hidden="true">{era.year}</p>
            )}
          </div>
          <div className="era-front">
            <div className="era-copy">
              <div>
                <h2 lang="en" dir="ltr" className={era.title.length > 30 ? 'long' : undefined}>{era.title}</h2>
                <p>{t(era.release)}</p>
              </div>
              <div>
                <p className="era-story">{t(era.story)}</p>
                <p className="listen">
                  <span>{t(ui.startWith)}</span>
                  {era.songs.map((song) => (
                    <a key={song} href={listenUrl(song)} target="_blank" rel="noreferrer" lang="en"><bdi>{song}</bdi></a>
                  ))}
                </p>
              </div>
            </div>
          </div>
        </section>
      ))}

      <nav className="years" aria-label={t(ui.eras)} data-hidden={!inJourney} inert={!inJourney}>
        {eras.map(({ id, year, title }, index) => (
          <button key={id} type="button" aria-current={index === active} aria-label={`${year}, ${title}`} onClick={() => goTo(index)}>
            {year}
          </button>
        ))}
      </nav>
    </div>
  );
}

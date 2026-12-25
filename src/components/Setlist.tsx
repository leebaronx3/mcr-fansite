import { useEffect, useState } from 'react';
import { moods, songs, ui, type MoodId } from '../content';
import { useLang } from '../i18n';
import { load, save } from '../storage';

const MAX_SONGS = 12;
const knownTitles = new Set(songs.map(({ title }) => title));
const isSetlist = (value: unknown): value is string[] =>
  Array.isArray(value) && value.length <= MAX_SONGS && value.every((title) => knownTitles.has(title));

type CopyState = 'idle' | 'copied' | 'failed';

export function Setlist() {
  const { t } = useLang();
  const [mood, setMood] = useState<MoodId | null>(null);
  const [picked, setPicked] = useState<string[]>(() => load('setlist', isSetlist, []));
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const isFull = picked.length >= MAX_SONGS;

  useEffect(() => {
    save('setlist', picked);
    setCopyState('idle');
  }, [picked]);

  const toggle = (title: string) =>
    setPicked((current) =>
      current.includes(title) ? current.filter((item) => item !== title) : [...current, title].slice(0, MAX_SONGS),
    );

  const moveUp = (index: number) =>
    setPicked((current) => {
      const moved = current[index];
      return moved && index > 0 ? current.toSpliced(index, 1).toSpliced(index - 1, 0, moved) : current;
    });

  const copy = async () => {
    const lines = picked.map((title, index) => `${index + 1}. ${title}`);
    try {
      await navigator.clipboard.writeText([t(ui.mySetlist), ...lines].join('\n'));
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  };

  const status = copyState === 'copied' ? t(ui.copied) : copyState === 'failed' ? t(ui.copyFailed) : isFull ? t(ui.full) : '';

  return (
    <section id="setlist" className="setlist" data-ink="#f1f1ee">
      <div className="setlist-intro">
        <h2>{t(ui.setlistTitle)}</h2>
        <p>{t(ui.setlistIntro)}</p>
        <div className="moods" role="group" aria-label={t(ui.mood)}>
          {moods.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={mood === id} onClick={() => setMood(mood === id ? null : id)}>
              {t(label)}
            </button>
          ))}
        </div>
      </div>

      <ul className="songs" dir="ltr" lang="en">
        {songs.map((song) => {
          const position = picked.indexOf(song.title);
          return (
            <li key={song.title} data-dim={mood !== null && song.mood !== mood}>
              <button type="button" aria-pressed={position >= 0} disabled={isFull && position < 0} onClick={() => toggle(song.title)}>
                {song.title}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="sheet">
        <p className="sheet-title">{t(ui.mySetlist)}</p>
        {picked.length === 0 ? (
          <p>{t(ui.emptySetlist)}</p>
        ) : (
          <>
            <ol dir="ltr" lang="en">
              {picked.map((title, index) => (
                <li key={title}>
                  <span>{title}</span>
                  <button type="button" disabled={index === 0} aria-label={`${t(ui.moveUp)} ${title}`} onClick={() => moveUp(index)}>↑</button>
                  <button type="button" aria-label={`${t(ui.remove)} ${title}`} onClick={() => toggle(title)}>×</button>
                </li>
              ))}
            </ol>
            <div className="actions">
              <button type="button" onClick={copy}>{t(ui.copy)}</button>
              <button type="button" onClick={() => setPicked([])}>{t(ui.clear)}</button>
            </div>
          </>
        )}
        <p role="status">{status}</p>
      </div>
    </section>
  );
}

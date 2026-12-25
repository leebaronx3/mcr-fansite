import { Header } from './components/Header';
import { Journey } from './components/Journey';
import { News } from './components/News';
import { Setlist } from './components/Setlist';
import { Story } from './components/Story';
import { band, ui } from './content';
import { useLang } from './i18n';

export function App() {
  const { t } = useLang();

  return (
    <>
      <a className="skip" href="#now">{t(ui.skip)}</a>
      <Header />
      <main>
        <Journey />
        <News />
        <Setlist />
        <Story />
        <section id="band" className="band" data-ink="#17204a">
          <h2>{t(ui.bandTitle)}</h2>
          {band.map((member, index) => (
            <details key={member.name.en} name="band" open={index === 0}>
              <summary>
                <span className="band-name">{t(member.name)}</span>
                <span>{t(member.role)}</span>
              </summary>
              <p>{t(member.bio)}</p>
            </details>
          ))}
          <p className="drums">{t(ui.drums)}</p>
        </section>
      </main>
      <footer data-ink="#ece7d8">
        <p className="goodbye">{t(ui.goodbye)}</p>
        <div>
          <p>{t(ui.footer)}</p>
          <a href="https://www.mychemicalromance.com" target="_blank" rel="noreferrer">{t(ui.official)}</a>
          <a href="#top">{t(ui.again)}</a>
        </div>
      </footer>
    </>
  );
}

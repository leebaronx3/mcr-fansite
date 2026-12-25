import type { ReactNode } from 'react';
import type { EraId } from '../content';

/** Original illustrations. Colors come from the active era's CSS variables. */
const range = (count: number) => Array.from({ length: count }, (_, index) => index);

// An attic window, the only light on in the street.
const attic = (
  <>
    {range(70).map((i) => (
      <path key={i} d={`M${(i * 173) % 1460} ${(i * 97) % 380}l-9 34`} stroke="var(--ink)" strokeWidth="2" opacity=".28" />
    ))}
    <path className="fill-deep" d="M0 420V300l90-70 90 70v-40l110-80 110 80v160zM1040 420V270l100-80 100 80v30l100-75 100 75v120z" />
    <path className="fill-deep" d="M430 420V220L720 20l290 200v200z" />
    <path className="fill-accent" d="M650 230v-60a70 70 0 0 1 140 0v60z" />
    <path d="M720 100v130M650 170h140" stroke="var(--deep)" strokeWidth="9" />
    <path className="fill-accent" opacity=".14" d="M650 230h140l240 190H410z" />
  </>
);

// A graveyard under a huge moon.
const graveyard = (
  <>
    <circle className="fill-accent" cx="980" cy="205" r="185" />
    <path className="fill-deep" d="M0 350q360-80 720-20t720-30v120H0z" />
    {[60, 210, 330, 520, 640, 800, 1080, 1210, 1340].map((x, i) =>
      i % 3 === 1 ? (
        <path key={x} className="fill-deep" d={`M${x + 22} 370V210h-28v-22h28v-38h22v38h28v22h-28v160z`} />
      ) : (
        <path key={x} className="fill-deep" d={`M${x} 370V${265 - (i % 4) * 14}a38 38 0 0 1 76 0V370z`} />
      ),
    )}
    <path d="M905 350V190M905 260l-70-70M905 230l62-78M905 190l-34-72M850 205l-48-6M942 183l44-4M905 190l24-70" stroke="var(--deep)" strokeWidth="11" strokeLinecap="round" fill="none" />
  </>
);

// Banners on the march, in falling paper.
const procession = (
  <>
    {range(90).map((i) => (
      <rect key={i} className={i % 5 === 0 ? 'fill-accent' : 'fill-ink'} x={(i * 211) % 1440} y={(i * 83) % 330} width={5 + (i % 4) * 3} height="7" transform={`rotate(${i * 37} ${(i * 211) % 1440} ${(i * 83) % 330})`} opacity=".75" />
    ))}
    {range(13).map((i) => {
      const x = 30 + i * 114;
      const top = 90 + ((i * 53) % 95);
      return (
        <g key={i} transform={`rotate(${((i * 29) % 11) - 5} ${x} 420)`}>
          <path d={`M${x} 430V${top - 16}`} stroke="var(--ink)" strokeWidth="6" />
          <path className={i === 7 ? 'fill-accent' : 'fill-ink'} d={`M${x} ${top}q38-22 68 0t44-2l-22 46 22 44q-24 14-52 0t-60 2z`} />
        </g>
      );
    })}
    <path className="fill-ink" d={`M0 420V372${range(48).map((i) => `q15-${26 + ((i * 7) % 20)} 30 0`).join('')}V420z`} />
  </>
);

// A desert highway into a striped sun.
const desert = (
  <>
    <circle className="fill-accent" cx="720" cy="270" r="230" />
    {range(6).map((i) => (
      <rect key={i} x="480" y={150 + i * 26} width="480" height={4 + i * 2.6} fill="var(--bg)" />
    ))}
    <path className="fill-second" d="M0 300l130-70h170l60 60 120 10h480l70-90h210l60 70 140 20v120H0z" />
    <path className="fill-ink" d="M700 300h40l330 120H370z" />
    <path d="M720 306v14M720 334v22M720 374v46" stroke="var(--bg)" strokeWidth="9" />
    <path d="M190 400V210M190 330h-52v-62M190 300h50v-66M1250 400V250M1250 340h44v-50" stroke="var(--ink)" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path className="fill-accent" d="M330 20l-70 110h44l-34 90 96-124h-48l44-76z" />
  </>
);

// A felled tree, and what grows out of it.
const stump = (
  <>
    <path className="fill-deep" d="M0 420v-50q360-40 720-20t720-10v80z" />
    <path className="fill-deep" d="M440 390q70-60 60-190h440q-10 130 80 190z" />
    <ellipse className="fill-ink" cx="720" cy="200" rx="222" ry="74" />
    {range(6).map((i) => (
      <ellipse key={i} cx={720 + i * 5} cy={200 - i} rx={196 - i * 34} ry={64 - i * 11} fill="none" stroke="var(--deep)" strokeWidth="4" />
    ))}
    <path d="M745 196q-14-70 22-140M756 118q40 0 60-36M750 140q-42-6-58-42" stroke="var(--accent)" strokeWidth="8" strokeLinecap="round" fill="none" />
    <path className="fill-accent" d="M767 56q-34-24-14-52 34 20 14 52zM816 82q6-40 44-38-6 38-44 38zM692 98q-40 4-46-32 38-4 46 32z" />
    {[180, 260, 330, 1090, 1180, 1300].map((x, i) => (
      <g key={x}>
        <path d={`M${x} 384v-${46 + (i % 3) * 22}`} stroke="var(--ink)" strokeWidth="11" />
        <path className="fill-accent" d={`M${x - 38} ${340 - (i % 3) * 22}a38 32 0 0 1 76 0z`} />
      </g>
    ))}
  </>
);

const scenes: Record<EraId, ReactNode> = {
  bullets: attic,
  revenge: graveyard,
  parade: procession,
  killjoys: desert,
  decay: stump,
};

export function Scene({ era }: { era: EraId }) {
  return (
    <svg key={era} className="scene" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {scenes[era]}
    </svg>
  );
}

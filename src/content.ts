import type { Localized } from './i18n';

const l = (he: string, en: string): Localized => ({ he, en });

export const ui = {
  pageTitle: l('עליית הגג, אתר מעריצים ל-My Chemical Romance', 'The Attic, a My Chemical Romance fan site'),
  siteName: l('עליית הגג', 'The Attic'),
  language: l('שפה', 'Language'),
  eras: l('תקופות', 'Eras'),
  skip: l('דילוג אל אחרי המסע', 'Skip past the journey'),
  menu: l('ניווט', 'Navigation'),
  menuOpen: l('תפריט', 'Menu'),
  menuClose: l('סגירה', 'Close'),
  navEras: l('התקופות', 'The eras'),
  waitTitle: l('האלבום האחרון יצא ב-2010. הבא מתוכנן ל-2027.', 'The last album came out in 2010. The next is planned for 2027.'),
  waitNote: l('נכון לדצמבר 2026', 'As of December 2026'),
  goodbye: l('נתראה ב-2028', 'See you in 2028'),
  again: l('שוב מההתחלה', 'Back to the start'),
  navNow: l('מה קורה עכשיו', 'What’s new'),
  navSetlist: l('הסטליסט שלי', 'My setlist'),
  navStory: l('הסיפור', 'The story'),
  navBand: l('הלהקה', 'The band'),
  startWith: l('להתחיל מכאן', 'Start with these'),
  nowTitle: l('מה קורה עכשיו', 'What’s new'),
  setlistTitle: l('ההופעה שלכם', 'Your show'),
  setlistIntro: l(
    'בחרו עד 12 שירים וסדרו אותם כמו שהייתם רוצים לשמוע אותם בהופעה.',
    'Choose up to 12 songs and put them in the order you’d want to hear them live.',
  ),
  mood: l('מצב רוח', 'Mood'),
  emptySetlist: l('עוד אין שירים. לחיצה על שיר מוסיפה אותו לכאן.', 'No songs yet. Choose a song to add it here.'),
  full: l('הסטליסט מלא. הסירו שיר כדי להוסיף אחר.', 'Your setlist is full. Remove a song to add another.'),
  copy: l('העתקת הסטליסט', 'Copy setlist'),
  copied: l('הסטליסט הועתק', 'Setlist copied'),
  copyFailed: l('ההעתקה נחסמה. אפשר לסמן את הרשימה ולהעתיק ידנית.', 'Copying was blocked. Select the list and copy it by hand.'),
  clear: l('ניקוי הרשימה', 'Clear list'),
  moveUp: l('להקדים את', 'Move up'),
  remove: l('להסיר את', 'Remove'),
  mySetlist: l('הסטליסט שלי ל-My Chemical Romance', 'My MCR setlist'),
  storyTitle: l('מעליית גג לאצטדיונים', 'From an attic to stadiums'),
  bandTitle: l('הלהקה', 'The band'),
  drums: l(
    'ליד התופים: מאט פליסייה היה המתופף הראשון (2001 עד 2004), ואחריו בוב ברייר (2004 עד 2010), שהלך לעולמו ב-2024. מאז האיחוד מתופף איתם בהופעות ג׳ארוד אלכסנדר.',
    'On drums: Matt Pelissier was the first (2001 to 2004), followed by Bob Bryar (2004 to 2010), who died in 2024. Jarrod Alexander has drummed with them live since the reunion.',
  ),
  footer: l(
    'אתר מעריצים לא רשמי, ללא קשר ללהקה או לחברת התקליטים. כל האיורים כאן מקוריים.',
    'An unofficial fan site with no connection to the band or its label. All illustrations here are original.',
  ),
  official: l('לאתר הרשמי של הלהקה', 'Visit the band’s official site'),
} as const;

export const eraIds = ['bullets', 'revenge', 'parade', 'killjoys', 'decay'] as const;
export type EraId = (typeof eraIds)[number];

export interface Era {
  id: EraId;
  year: number;
  title: string;
  release: Localized;
  story: Localized;
  songs: readonly string[];
}

export const eras: readonly Era[] = [
  {
    id: 'bullets',
    year: 2002,
    title: 'I Brought You My Bullets, You Brought Me Your Love',
    release: l('אלבום ראשון, 23 ביולי 2002', 'Debut album, July 23, 2002'),
    story: l(
      'ההקלטות הראשונות נעשו בעליית הגג של המתופף. אלבום הבכורה שבא אחריהן מהיר, מחוספס ומלא ערפדים. ג׳ף ריקלי מלהקת Thursday הפיק אותו, ופרנק איירו הצטרף ממש לפני שההקלטות התחילו.',
      'The first recordings were made in the drummer’s attic. The debut that followed is fast, raw and full of vampires. Geoff Rickly of Thursday produced it, and Frank Iero joined just before recording began.',
    ),
    songs: ['Vampires Will Never Hurt You', 'Headfirst for Halos', 'Demolition Lovers'],
  },
  {
    id: 'revenge',
    year: 2004,
    title: 'Three Cheers for Sweet Revenge',
    release: l('אלבום שני, 8 ביוני 2004', 'Second album, June 8, 2004'),
    story: l(
      'האלבום שהוציא אותם מהמועדונים הקטנים. יש בו אבל, נקמה והומור שחור. את Helena כתבו ג׳רארד ומייקי לזכר סבתם, אלנה.',
      'The album that took them out of small clubs, built on grief, revenge and black humor. Helena is Gerard and Mikey’s tribute to their grandmother, Elena.',
    ),
    songs: ['Helena', 'I’m Not Okay (I Promise)', 'The Ghost of You'],
  },
  {
    id: 'parade',
    year: 2006,
    title: 'The Black Parade',
    release: l('אלבום שלישי, 23 באוקטובר 2006', 'Third album, October 23, 2006'),
    story: l(
      'אופרת רוק על חולה שהמוות מגיע אליו בדמות הזיכרון האהוב עליו: מצעד. לייזה מינלי מתארחת ב-Mama. עשרים שנה אחרי, המהדורה המחודשת הביאה ללהקה מקום ראשון, לראשונה, בארצות הברית ובבריטניה.',
      'A rock opera about a patient whose death arrives as his fondest memory: a parade. Liza Minnelli guests on Mama. Twenty years later, the reissue gave the band its first number one album in the US and the UK.',
    ),
    songs: ['Welcome to the Black Parade', 'Famous Last Words', 'Mama'],
  },
  {
    id: 'killjoys',
    year: 2010,
    title: 'Danger Days: The True Lives of the Fabulous Killjoys',
    release: l('אלבום רביעי, 22 בנובמבר 2010', 'Fourth album, November 22, 2010'),
    story: l(
      'אחרי כל השחור הגיע הצבע. חבורת מורדים במדבר הקליפורני נלחמת בתאגיד ששולט בכול, ושדרן רדיו פיראטי מלווה אותם לאורך הדרך.',
      'After all that black came color. A gang of rebels in the California desert fights the corporation that runs everything, with a pirate radio DJ narrating along the way.',
    ),
    songs: ['Na Na Na', 'Planetary (GO!)', 'The Kids from Yesterday'],
  },
  {
    id: 'decay',
    year: 2022,
    title: 'The Foundations of Decay',
    release: l('סינגל, 12 במאי 2022', 'Single, May 12, 2022'),
    story: l(
      'השיר החדש הראשון מאז האיחוד, שיצא בלי שום אזהרה כמה ימים לפני סיבוב ההופעות. שש דקות איטיות וכבדות על הזדקנות, על מה שנשאר ועל לקום בכל זאת.',
      'The first new song since the reunion, released without warning days before the tour. Six slow, heavy minutes about aging, what remains, and getting up anyway.',
    ),
    songs: ['The Foundations of Decay'],
  },
];

export interface NewsItem {
  title: Localized;
  body: Localized;
  source: { label: string; url: string };
}

export const news: readonly NewsItem[] = [
  {
    title: l('אלבום חמישי בדרך', 'A fifth album is on the way'),
    body: l(
      'ב-30 באוקטובר, על הבמה בהוליווד בול, ג׳רארד וויי אמר שהלהקה רוצה להקליט אלבום חדש ב-2027. זה יהיה אלבום האולפן הראשון שלהם מאז 2010.',
      'On October 30, on stage at the Hollywood Bowl, Gerard Way said the band wants to make a new record in 2027. It would be their first studio album since 2010.',
    ),
    source: { label: 'NME', url: 'https://www.nme.com/news/music/my-chemical-romance-gerard-way-plans-new-album-2027-touring-2028-3974719' },
  },
  {
    title: l('הפסקה מהופעות', 'A break from shows'),
    body: l(
      'ב-2027 כנראה לא יהיו הופעות. וויי אמר שהוא מקווה לראות את הקהל שוב ב-2028.',
      'There will probably be no shows in 2027. Way said he hopes to see everyone again in 2028.',
    ),
    source: { label: 'Loudwire', url: 'https://loudwire.com/my-chemical-romance-2027-plans-new-album-no-shows/' },
  },
  {
    title: l('המצעד הסתיים בג׳קרטה', 'The parade ended in Jakarta'),
    body: l(
      'סיבוב ההופעות לכבוד 20 שנה ל-The Black Parade נגמר בנובמבר 2026. בדרך הוא עבר בשלושה ערבים בוומבלי ובחמישה בהוליווד בול.',
      'The tour marking 20 years of The Black Parade closed in November 2026, after three nights at Wembley and five at the Hollywood Bowl.',
    ),
    source: { label: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/The_Black_Parade_2026' },
  },
];

export const moods = [
  { id: 'scream', label: l('לצעוק', 'Scream') },
  { id: 'cry', label: l('לבכות', 'Cry') },
  { id: 'dance', label: l('לקפוץ', 'Jump') },
  { id: 'rise', label: l('לקום מחדש', 'Get back up') },
] as const;
export type MoodId = (typeof moods)[number]['id'];

export interface Song {
  title: string;
  year: number;
  mood: MoodId;
}

export const songs: readonly Song[] = [
  { title: 'Vampires Will Never Hurt You', year: 2002, mood: 'scream' },
  { title: 'Our Lady of Sorrows', year: 2002, mood: 'scream' },
  { title: 'Headfirst for Halos', year: 2002, mood: 'dance' },
  { title: 'Demolition Lovers', year: 2002, mood: 'cry' },
  { title: 'Skylines and Turnstiles', year: 2002, mood: 'rise' },
  { title: 'Helena', year: 2004, mood: 'cry' },
  { title: 'I’m Not Okay (I Promise)', year: 2004, mood: 'scream' },
  { title: 'The Ghost of You', year: 2004, mood: 'cry' },
  { title: 'Thank You for the Venom', year: 2004, mood: 'scream' },
  { title: 'Give ’Em Hell, Kid', year: 2004, mood: 'dance' },
  { title: 'Cemetery Drive', year: 2004, mood: 'cry' },
  { title: 'Welcome to the Black Parade', year: 2006, mood: 'rise' },
  { title: 'Dead!', year: 2006, mood: 'dance' },
  { title: 'Teenagers', year: 2006, mood: 'dance' },
  { title: 'Mama', year: 2006, mood: 'scream' },
  { title: 'Cancer', year: 2006, mood: 'cry' },
  { title: 'I Don’t Love You', year: 2006, mood: 'cry' },
  { title: 'Famous Last Words', year: 2006, mood: 'rise' },
  { title: 'Na Na Na', year: 2010, mood: 'dance' },
  { title: 'Planetary (GO!)', year: 2010, mood: 'dance' },
  { title: 'DESTROYA', year: 2010, mood: 'scream' },
  { title: 'SING', year: 2010, mood: 'rise' },
  { title: 'The Kids from Yesterday', year: 2010, mood: 'rise' },
  { title: 'The Foundations of Decay', year: 2022, mood: 'rise' },
];

export const story: readonly { year: string; text: Localized }[] = [
  { year: '2001', text: l('ג׳רארד וויי רואה את מגדלי התאומים קורסים ומחליט להקים להקה. מייקי מוצא את השם על ספר של ארווין ולש, בחנות הספרים שבה עבד.', 'Gerard Way sees the Twin Towers fall and decides to start a band. Mikey finds the name on an Irvine Welsh book in the bookstore where he works.') },
  { year: '2002', text: l('אלבום הבכורה יוצא בלייבל העצמאי Eyeball Records.', 'The debut album comes out on the independent label Eyeball Records.') },
  { year: '2004', text: l('המעבר ל-Reprise והאלבום Three Cheers for Sweet Revenge.', 'The move to Reprise, and Three Cheers for Sweet Revenge.') },
  { year: '2006', text: l('The Black Parade יוצא והופך לאלבום שמגדיר דור.', 'The Black Parade arrives and becomes a generation’s album.') },
  { year: '2010', text: l('Danger Days מחליף את השחור בצבעי מדבר.', 'Danger Days trades the black for desert color.') },
  { year: '2013', text: l('ב-22 במרץ הלהקה מודיעה שהיא מתפרקת.', 'On March 22 the band announces its breakup.') },
  { year: '2019', text: l('בהאלווין מגיעה ההודעה על האיחוד. ב-20 בדצמבר הם שוב על הבמה, בלוס אנג׳לס.', 'The reunion is announced on Halloween. On December 20 they are back on stage in Los Angeles.') },
  { year: '2022', text: l('שיר חדש ראשון אחרי שנים, וסיבוב איחוד שנדחה בגלל הקורונה יוצא סוף סוף לדרך.', 'A first new song in years, and the reunion tour delayed by the pandemic finally begins.') },
  { year: '2025', text: l('מצעד חדש יוצא לדרך, הפעם באצטדיונים.', 'A new parade sets off, this time in stadiums.') },
  { year: '2026', text: l('20 שנה ל-The Black Parade, מקום ראשון, והבטחה לאלבום חמישי.', 'Twenty years of The Black Parade, a number one, and the promise of a fifth album.') },
];

export const band: readonly { name: Localized; role: Localized; bio: Localized }[] = [
  {
    name: l('ג׳רארד וויי', 'Gerard Way'),
    role: l('שירה', 'Vocals'),
    bio: l('למד אמנות ועבד בתעשיית הקומיקס לפני הלהקה. יצר את הקומיקס The Umbrella Academy, שהפך לסדרה בנטפליקס.', 'Studied art and worked in comics before the band. Created The Umbrella Academy, the comic that became a Netflix series.'),
  },
  {
    name: l('ריי טורו', 'Ray Toro'),
    role: l('גיטרה מובילה', 'Lead guitar'),
    bio: l('בלהקה מההתחלה. הסולואים הגדולים והגיטרות בהרמוניה הם שלו. ב-2016 הוציא אלבום סולו.', 'There from the start. The big solos and harmonized guitars are his. Released a solo album in 2016.'),
  },
  {
    name: l('פרנק איירו', 'Frank Iero'),
    role: l('גיטרה קצבית', 'Rhythm guitar'),
    bio: l('הגיע מ-Pencey Prep והצטרף ב-2002. בשנות הפירוק הוביל הרכבים משלו.', 'Came from Pencey Prep and joined in 2002. Fronted bands of his own during the breakup years.'),
  },
  {
    name: l('מייקי וויי', 'Mikey Way'),
    role: l('בס', 'Bass'),
    bio: l('אחיו הצעיר של ג׳רארד, ומי שנתן ללהקה את השם. הקים את Electric Century בשנות הפירוק.', 'Gerard’s younger brother, and the one who named the band. Formed Electric Century during the breakup years.'),
  },
];

// The drawings of this site: each step of a shot has its own instrument from the app, at full page size.
// All are decoration (aria-hidden), computed while building; colours and motion are in app/site.css.
import { base, edit } from '../lib/site.js';

const r = (n) => Math.round(n * 10) / 10;

// An e-mail address that never stands whole in the page: it carries only its parts and the spelled-out form
// ("support at roastfolio dot coffee"); /mail.js joins them into a mailto link in the browser.
// Without the script the spelled-out form stays, which a person can still read.
export function Mail({ address, at }) {
  const [user, domain = ''] = address.split('@');
  const labels = domain.split('.');
  return (
    <a className="mail" data-u={user} data-d={[...labels].reverse().join(' ')} {...(at ? edit(at) : {})}>
      {`${user} at ${labels.join(' dot ')}`}
    </a>
  );
}

// The scale under the portafilter: a long tick every fifth step, cut off by both edges of the screen.
export function Ruler() {
  let short = '';
  let long = '';
  for (let i = 0; i < 260; i++) {
    const x = i * 16 + 8;
    if (i % 5) short += `M${x} 34v28`;
    else long += `M${x} 14v68`;
  }
  return (
    <div className="ruler" aria-hidden="true">
      <svg width="100%" height="96"><g className="ticks"><path className="fine" d={short} /><path className="bold" d={long} /></g></svg>
      <span className="pointer" />
    </div>
  );
}

// The way into the grind question: the app's grinder pours, and a heap of ground coffee grows under it as you scroll,
// finest on the left and coarsest on the right, running on into the dark section. --grow goes from 0 (flat) to 1.
function Grind() {
  const picture = (name) => ({ backgroundImage: `url(${base}/grind/${name}.webp)` });
  let edge = '';
  // One smooth line: a heap in the middle that runs out in two soft swells.
  for (let x = 0; x <= 100; x += 0.5) {
    const peak = Math.exp(-(((x - 50) / 15) ** 2));
    const swell = Math.cos(((x - 50) / 22) * Math.PI) * 1.4 * (1 - peak);
    edge += `${x}% calc(90% - var(--grow) * ${r(5 + 23 * peak - swell)}%),`;
  }
  return (
    <div className="grind" aria-hidden="true">
      <span className="grind-fall" style={{ '--img': `url(${base}/grind/fall.webp)` }} />
      <span className="grind-mill" style={picture('grinder')} />
      <span className="grind-heap" style={{ clipPath: `polygon(${edge}100% 100%,0% 100%)` }}>
        {[0, 1, 2, 3, 4].map((i) => <span key={i} style={picture(`close${i}`)} />)}
      </span>
    </div>
  );
}

// The dose step: the app's dose ruler, bent into an arc that passes behind the phone. A gram is 5.3 degrees, with its
// tenths; --g is the weight in tenths of a gram, and scrolling slides the band along.
function Scale() {
  const point = (v, rad) => {
    const a = (v * 0.53 * Math.PI) / 180;
    return `${r(Math.sin(a) * rad)} ${r(-Math.cos(a) * rad)}`;
  };
  const ticks = { fine: '', mid: '', bold: '' };
  for (let v = 40; v <= 320; v++) {
    const [kind, long] = v % 10 === 0 ? ['bold', 88] : v % 5 === 0 ? ['mid', 62] : ['fine', 36];
    ticks[kind] += `M${point(v, 1270)}L${point(v, 1270 - long)}`;
  }
  return (
    <div className="scale" aria-hidden="true">
      <svg viewBox="-800 -1316 1600 640">
        <circle className="band" r="1185" />
        <g className="scale-turn">
          {Object.entries(ticks).map(([kind, d]) => <path key={kind} className={kind} d={d} />)}
          {Array.from({ length: 29 }, (_, i) => i + 4).map((g) => <text key={g} y="-1125" transform={`rotate(${r(g * 5.3)})`}>{g}</text>)}
        </g>
      </svg>
    </div>
  );
}

// The app's stopwatch, cut off by the edge of the screen: its own picture (public/stopwatch.webp, 785 x 885, the dial's
// middle at 393 / 495, radius 303), and on it the dial, hand and shaded time drawn as the app draws them. To 25 seconds.
function Dial() {
  const RADIUS = 303;
  const at = (second, rad) => {
    const a = (second * 6 * Math.PI) / 180;
    return `${r(Math.sin(a) * rad)} ${r(-Math.cos(a) * rad)}`;
  };
  let fine = '';
  let bold = '';
  for (let i = 0; i < 60; i++) {
    const long = i % 5 === 0;
    const d = `M${at(i, RADIUS * 0.95)}L${at(i, RADIUS * (long ? 0.82 : 0.88))}`;
    if (long) bold += d;
    else fine += d;
  }
  return (
    <svg className="dial" viewBox="393 0 392 885" aria-hidden="true">
      <image href={`${base}/stopwatch.webp`} width="785" height="885" />
      <g transform="translate(393 495)">
        <circle className="swept" r={RADIUS * 0.475} pathLength="60" transform="rotate(-90)" />
        <path className="fine" d={fine} />
        <path className="bold" d={bold} />
        {[10, 20, 30, 60].map((n) => <text key={n} x={r(Math.sin((n * Math.PI) / 30) * RADIUS * 0.63)} y={r(-Math.cos((n * Math.PI) / 30) * RADIUS * 0.63)}>{n}</text>)}
        <g className="hand">
          <path d={`M0 ${RADIUS * 0.2}V${-RADIUS * 0.82}`} />
        </g>
        <circle className="hub" r="26" />
        <circle className="pin" r="9" />
      </g>
    </svg>
  );
}

// Coffee running into the glass: its surface rises with the page, sways a little and flows on into the next section.
function Pour() {
  return (
    <div className="pour" aria-hidden="true">
      <svg viewBox="0 0 1440 200" preserveAspectRatio="none">
        <path className="crema" d="M0 70C180 30 340 30 540 62S920 108 1130 66S1350 36 1440 48V300H0Z" />
        <path className="coffee" d="M0 104C190 74 360 70 560 98S930 138 1140 104S1350 74 1440 86V300H0Z" />
      </svg>
    </div>
  );
}

// Over the first app picture: the home screen of an iPhone with the app installed (icons from Apple's iPhone
// Simulator over the app's cup, public/home.webp), and a man's hand (made with Nano Banana, public/hand.webp) that taps the app.
// Where the icon is in the screenshot: see .home-screen in site.css.
export function HomeScreen({ app }) {
  return (
    <>
      <span className="home" aria-hidden="true">
        <span className="home-screen" style={{ backgroundImage: `url(${base}/home.webp)` }}><span className="home-press" /></span>
        {/* The app opens the way iOS does it: a window grows out of the icon and becomes the whole screen. */}
        <span className="home-app">
          {app && <span className="home-app-shot" style={{ backgroundImage: `url(${app})` }} />}
          <span className="home-app-icon" style={{ backgroundImage: `url(${base}/app-icon.png)` }} />
        </span>
        <span className="home-island" />
      </span>
      <span className="finger" aria-hidden="true" style={{ backgroundImage: `url(${base}/hand.webp)` }} />
    </>
  );
}

// The tap on „Done“ that puts the rating away, with the same hand as at the start; then the next part comes up.
export function Tapped({ children }) {
  return (
    <span className="tapped">
      {children}
      <span className="tap-press" aria-hidden="true" />
      <span className="tap-ring" aria-hidden="true" />
      <span className="tap-hand" aria-hidden="true" style={{ backgroundImage: `url(${base}/hand.webp)` }} />
    </span>
  );
}

// The way from the espresso to the rating: real beans (the app's own pictures) come out from under the dark section.
// Each: left in %, how far below the edge (in bean widths), width in vw, degrees, which picture.
const SPILLED = [
  [3, 0.3, 5.2, -38, 1], [10, 0.95, 3.4, 52, 3], [17, 0.15, 4.4, 18, 2], [25, 0.55, 5.8, -64, 3], [33, 0.05, 3.6, 40, 1],
  [41, 0.85, 4.2, -15, 2], [49, 0.25, 6, 27, 1], [58, 1.05, 3.2, -48, 3], [65, 0.2, 4.6, 70, 3], [73, 0.7, 5.4, -22, 2],
  [81, 0.1, 3.8, 58, 2], [89, 0.6, 4.8, -55, 1], [97, 0.2, 4, 33, 3],
  // A few that fell further.
  [7, 1.9, 2.4, 24, 2], [21, 2.2, 2.2, -70, 1], [37, 1.6, 2.8, 61, 3], [54, 2.1, 2.3, -34, 2], [69, 1.8, 2.6, 12, 1], [86, 2, 2.2, 75, 3],
];
function Beans() {
  return (
    <div className="beans" aria-hidden="true">
      {SPILLED.map(([x, below, w, turn, n], i) => (
        <span key={i} style={{ '--x': `${x}%`, '--edge': r(Math.sqrt(1 - ((x - 50) / 75) ** 2)), '--below': below, '--w': w, '--turn': `${turn}deg`, '--i': (i * 7) % 19, backgroundImage: `url(${base}/beans/bean${n}.webp)` }} />
      ))}
    </div>
  );
}

// Steam over the last cup: it rises off the whole surface and stays about as wide as the cup.
export function Steam() {
  return <span className="steam" aria-hidden="true" style={{ '--steam': `url(${base}/hero/cup-steam.webp)`, '--steam-still': `url(${base}/hero/cup-steam-still.webp)` }} />;
}

// „More than one grinder“: three of them standing on a shelf, in one picture. The middle one is the app's own.
export function Kit() {
  return <div className="kit" aria-hidden="true" style={{ backgroundImage: `url(${base}/kit/grinders.webp)` }} />;
}

// „How much espresso“: the coffee pours in from above, the beans underneath lead over to the rating.
const Yield = () => <><Pour /><Beans /></>;
const BANDS = { mahlgrad: Grind, dosis: Scale, zeit: Dial, menge: Yield };
export function Band({ id }) {
  const B = BANDS[id];
  return B ? <B /> : null;
}

// The first screen: the cup under its steam, coffee beans falling in and then drifting around it. The pieces in
// public/hero were cut out of the header picture, which stays on top, unseen, so that it can still be exchanged.
// Each bean: left and top in % of the free space, width in the picture's pixels, seconds per drift, degrees it turns.
const DRIFTING = [
  [7, 10, 216, 8, 14], [29, 5, 120, 6.5, -20], [69, 7, 156, 7.5, 18], [91, 17, 180, 9, -12],
  [4, 42, 168, 7, -16], [15, 64, 180, 8.5, 20], [8, 86, 168, 6, -14], [29, 89, 124, 7, 24],
  [95, 46, 168, 8, 16], [83, 67, 148, 6.5, -22], [71, 90, 168, 9.5, 12], [93, 88, 132, 7.5, -18],
];

export function Brew({ children }) {
  const layer = (name) => ({ backgroundImage: `url(${base}/hero/${name}.webp)` });
  return (
    <div className="brew">
      {DRIFTING.map(([x, y, w, s, r], i) => (
        <span key={i} className="bean" aria-hidden="true" style={{ ...layer(`bean${i + 1}`), '--x': `${x}%`, '--y': `${y}%`, '--w': w, '--time': `${s}s`, '--turn': `${r}deg`, '--wait': `${(i * 5) % 12 * 0.06}s` }} />
      ))}
      <div className="brew-stage">
        <span className="wisps" aria-hidden="true" style={{ '--steam': `url(${base}/hero/fan.webp)`, '--steam-still': `url(${base}/hero/fan-still.webp)` }} />
        <span className="brew-name" aria-hidden="true" style={layer('wordmark')} />
        <span className="brew-cup" style={layer('cup')} />
        <div className="brew-own">{children}</div>
      </div>
    </div>
  );
}

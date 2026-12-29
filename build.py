"""Builds the Roastfolio website into `public/`. No dependencies: python3 build.py

Fill in contact.txt first. While Name or Email is empty, the pages are built as a marked draft into `draft/`
(Apple refuses placeholders, and a privacy policy must name who is responsible). GitHub Pages publishes `public/` through
.github/workflows/pages.yml on every push to master.
"""
import html
import shutil
from pathlib import Path

HERE = Path(__file__).parent
SITE = 'https://roastfolio.coffee'
APP_STORE_URL = ''  # Fill in once the app is live, e.g. https://apps.apple.com/app/id1234567890

contact = {}
for line in (HERE / 'contact.txt').read_text().splitlines():
    if ':' in line and not line.startswith('#'):
        key, value = line.split(':', 1)
        contact[key.strip()] = value.strip()
MISSING = [k for k in ('Name', 'Email') if not contact.get(k)]
SCREENS = 7  # app screens on the home page: assets/screens/1.jpg to 7.jpg, one text each in T['en']['home']['screens']
MISSING += [f'screenshot {n}' for n in range(1, SCREENS + 1) if not (HERE / 'assets' / 'screens' / f'{n}.jpg').exists()]
WHO = html.escape(contact.get('Name') or '[Name]')
# The email never appears whole in the pages or the repo, so address harvesters that read plain HTML find nothing.
# contact.txt spells it out ("barista at roastfolio dot coffee"); the pages carry the parts and the written-out form,
# and /assets/mail.js joins them into a mailto link in the browser.
def mailtag(value, missing):
    user, _, domain = (value or '').replace('@', ' at ').partition(' at ')
    user, labels = user.strip(), [x.strip() for x in domain.replace('.', ' dot ').split(' dot ') if x.strip()]
    if not (user and labels):
        return missing
    return (f'<a class="mail" data-u="{html.escape(user)}" data-d="{html.escape(" ".join(reversed(labels)))}">'
            f'{html.escape(user)} at {" dot ".join(map(html.escape, labels))}</a>')


MAILTAG = mailtag(contact.get('Email'), '[Email]')  # privacy and legal pages
SUPPORTTAG = mailtag(contact.get('Support'), MAILTAG)  # help page; falls back to Email
WHERE = html.escape(contact.get('Address', ''))  # optional
OUT = HERE / ('draft' if MISSING else 'public')
DATE = {'en': '26 December 2026'}

CSS = """
:root{color-scheme:light dark;--bg:#e9d6bf;--bg2:#f4e8d8;--card:#fbf3e8;--ink:#24130b;--muted:#57392a;--bean:#6e3212;--line:rgba(36,19,11,.14);--accent:#6e3212;--onaccent:#fff6ea}
@media (prefers-color-scheme:dark){:root{--bg:#1b0f09;--bg2:#24140c;--card:#2c1a10;--ink:#f3e3d0;--muted:#cdb199;--bean:#e0a878;--line:rgba(243,227,208,.16);--accent:#e0a878;--onaccent:#24130b}}
:root[data-theme=light]{color-scheme:light;--bg:#e9d6bf;--bg2:#f4e8d8;--card:#fbf3e8;--ink:#24130b;--muted:#57392a;--bean:#6e3212;--line:rgba(36,19,11,.14);--accent:#6e3212;--onaccent:#fff6ea}
:root[data-theme=dark]{color-scheme:dark;--bg:#1b0f09;--bg2:#24140c;--card:#2c1a10;--ink:#f3e3d0;--muted:#cdb199;--bean:#e0a878;--line:rgba(243,227,208,.16);--accent:#e0a878;--onaccent:#24130b}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;background:linear-gradient(180deg,var(--bg2),var(--bg) 28rem) fixed,var(--bg);color:var(--ink);font:1.0625rem/1.6 -apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif;-webkit-text-size-adjust:100%}
a{color:var(--bean);text-underline-offset:.2em}a:hover{text-decoration-thickness:2px}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px;border-radius:6px}
.wrap{max-width:46rem;margin:0 auto;padding:0 1.25rem}
header.top{padding:1rem 0;border-bottom:1px solid var(--line)}
header.top .wrap{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap}
.brand{display:flex;align-items:center;gap:.6rem;font-weight:700;color:var(--ink);text-decoration:none;font-size:1.1rem}
.brand img{width:2rem;height:2rem;border-radius:.5rem}
nav{display:flex;gap:.25rem 1rem;flex-wrap:wrap;align-items:center}
nav a{color:var(--ink);text-decoration:none;padding:.4rem 0;border-bottom:2px solid transparent}
nav a:hover,nav a[aria-current]{border-bottom-color:var(--accent)}
nav .lang{color:var(--muted)}
main{padding:2.5rem 0 4rem}
h1{font-size:clamp(1.9rem,7vw,2.7rem);line-height:1.15;margin:0 0 1rem;text-wrap:balance}
h2{font-size:1.25rem;margin:2.2rem 0 .4rem}
p{margin:0 0 1rem}
.hero{text-align:center;padding:1rem 0 .5rem}
.hero .sub{font-size:1.25rem;color:var(--muted);max-width:30rem;margin:0 auto 1.5rem}
.btn{display:inline-block;background:var(--accent);color:var(--onaccent);padding:.8rem 1.5rem;border-radius:999px;font-weight:600;text-decoration:none}
.btn:hover{filter:brightness(1.1)}
.soon{display:inline-block;border:1px solid var(--line);background:var(--card);color:var(--muted);padding:.7rem 1.4rem;border-radius:999px}
.features{display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(14rem,1fr));margin:2.5rem 0}
.card{background:var(--card);border:1px solid var(--line);border-radius:1.1rem;padding:1.1rem 1.2rem}
.card h3{margin:0 0 .3rem;font-size:1.05rem}.card p{margin:0;color:var(--muted);font-size:1rem}
.note{background:var(--card);border:1px solid var(--line);border-radius:1.1rem;padding:1rem 1.2rem;margin:1.5rem 0}
footer{border-top:1px solid var(--line);padding:1.5rem 0 2.5rem;color:var(--muted);font-size:.95rem}
footer .wrap{display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap}
footer a{color:var(--muted)}
/* Back to top: a pill above the footer line. The arrow lifts on hover and takes off when the page flies up. */
header.top:focus{outline:none}
.fly{text-align:center;margin:0 0 1.6rem}
footer .totop{display:inline-flex;align-items:center;gap:.5rem;min-height:44px;padding:.55rem 1.15rem;border-radius:999px;
  border:1px solid var(--line);color:inherit;text-decoration:none;font-weight:600}
.totop svg{transition:transform .25s ease}
.totop:hover svg,.totop:focus-visible svg{transform:translateY(-3px)}
.totop.away svg{animation:takeoff .7s cubic-bezier(.5,0,.75,0) forwards}
@keyframes takeoff{0%{transform:none;opacity:1}100%{transform:translateY(-2.2rem);opacity:0}}
address{font-style:normal;margin:0 0 1rem}
.draft{background:#fde8a8;color:#4a3000;padding:.7rem 1rem;border-radius:.7rem;font-weight:600;margin-bottom:1.5rem}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.totop svg,.totop:hover svg{transition:none;transform:none}}
h1,h2,h3,.brand,.kicker{font-stretch:112%}

/* ---- Home: the app's look. Dark roast and grounds behind the cup, the app's screens, frosted glass over bag light. ---- */
html{-webkit-tap-highlight-color:transparent}body{overflow-x:clip}
.home{background:#0c0603}
.home header.top{position:absolute;inset:0 0 auto;z-index:3;border:0;padding-top:max(1rem,env(safe-area-inset-top))}
.home header.top .brand,.home nav a{color:#fff6ea}
nav a{min-height:44px;display:inline-flex;align-items:center}
.wrap{padding-left:max(1.25rem,env(safe-area-inset-left));padding-right:max(1.25rem,env(safe-area-inset-right))}
.home main{padding:0}

.hero{position:relative;isolation:isolate;overflow:hidden;color:#fff6ea;text-align:center;
  padding:calc(8.5rem + env(safe-area-inset-top)) max(1.25rem,env(safe-area-inset-right)) 4.5rem max(1.25rem,env(safe-area-inset-left));
  background:radial-gradient(ellipse 30rem 18rem at 50% 40%,rgba(138,80,48,.6),rgba(74,43,30,.28) 55%,transparent 100%),
             radial-gradient(ellipse 120% 85% at 50% 40%,#1c0d06 0,rgba(28,13,6,.97) 42%,rgba(28,13,6,.4) 82%,rgba(28,13,6,.55) 100%),
             url(/assets/grounds.jpg) center/420px repeat,#1c0d06}
.hero::after{content:"";position:absolute;z-index:-1;inset:auto 0 0;height:6rem;background:linear-gradient(transparent,#0c0603);pointer-events:none}
/* No z-index here: a layer of its own would hide the hero background from the cup, and its black would stay. */
.hero-in{position:relative;max-width:44rem;margin:0 auto}
.mark{display:flex;align-items:center;justify-content:center;gap:clamp(.6rem,3vw,1.4rem)}
.cupbox{position:relative;flex:0 0 auto;width:clamp(4.8rem,22vw,10.5rem)}
.title{display:flex;flex-direction:column;align-items:center;min-width:0}
.cup{display:block;width:100%;height:auto;mix-blend-mode:screen}
/* Steam starts on the coffee (a quarter down the picture) and rises above the cup. Sizes follow the cup. */
.steam{position:absolute;bottom:76%;left:50%;width:24%;aspect-ratio:1/2.8;border-radius:50%;
  background:radial-gradient(ellipse at 50% 80%,rgba(255,248,238,.42),rgba(255,248,238,0) 68%);filter:blur(6px);
  opacity:0;transform-origin:50% 100%;animation:steam 6s ease-in infinite;pointer-events:none}
.s1{margin-left:-24%}.s2{margin-left:-12%;animation-delay:2s}.s3{margin-left:0;animation-delay:4s}
@keyframes steam{0%{opacity:0;transform:translateY(10%) scale(.55,.6) rotate(0)}22%{opacity:.95}
  60%{opacity:.5;transform:translateY(-45%) scale(1.05,1.1) rotate(-8deg)}100%{opacity:0;transform:translateY(-95%) scale(1.45,1.5) rotate(7deg)}}
.hero h1{font-size:clamp(2.2rem,10vw,4.8rem);line-height:1;margin:0;letter-spacing:-.015em;
  background:linear-gradient(180deg,#fff6ea 30%,#f0c093);-webkit-background-clip:text;background-clip:text;color:transparent}
.hero .sub{font-size:clamp(1rem,4vw,1.45rem);color:#f0c093;margin:.55rem 0 0;font-weight:600;text-align:center;text-wrap:balance}
.mark{margin-bottom:1.8rem}
.hero .lead{color:#e3c6ac;max-width:33rem;margin:0 auto 1.8rem}
.hero .btn{background:#f0c093;color:#24130b;box-shadow:0 .5rem 1.6rem rgba(240,192,147,.25)}
.btn,.soon{min-height:48px;line-height:1.4}
.hero .soon{background:rgba(255,238,220,.08);border-color:rgba(255,238,220,.25);color:#fff6ea;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}

.kicker{text-transform:uppercase;letter-spacing:.14em;font-size:.8rem;font-weight:700;margin:0 0 1.6rem;text-align:center}
.show{background:#0c0603;color:#fff6ea;padding:2rem 0 6rem}
.show .kicker{margin-bottom:3.5rem}
.show .kicker{color:#f0c093}
/* The screens: one per line. Each one rises into view on its own as you scroll (Safari 26, Chrome; elsewhere they simply show). */
.screens{list-style:none;margin:0 auto;padding:0 max(1.25rem,env(safe-area-inset-left));max-width:52rem;display:flex;flex-direction:column;gap:clamp(4rem,14vw,7rem)}
.screen{display:grid;grid-template-columns:minmax(0,17rem) minmax(0,1fr);align-items:center;gap:3.5rem;text-align:left}
.screen:nth-child(even){grid-template-columns:minmax(0,1fr) minmax(0,17rem)}
.screen:nth-child(even) .phone{order:2}
/* The frame is a fixed rim, not a percentage: padding in % follows the column, not the phone, and squeezed the screenshot. */
.phone{position:relative;width:100%;border-radius:13.5%/6.2%;padding:clamp(.35rem,1.5vw,.55rem);background:linear-gradient(145deg,#3b3530,#141110 45%,#2a2522);
  box-shadow:0 0 0 1px rgba(255,255,255,.08) inset,0 1.4rem 3rem rgba(0,0,0,.55),0 0 4rem rgba(201,143,98,.14)}
.phone img,.phone .ph{display:block;width:100%;height:auto;aspect-ratio:640/1391;border-radius:11.5%/5.3%;background:#e3c6ac}
.phone .ph{display:flex;align-items:center;justify-content:center;color:#57392a;font-size:.85rem;padding:1rem}
.screen .num{display:block;font:700 .85rem/1 ui-monospace,"SF Mono",monospace;color:#f0c093;letter-spacing:.12em;margin-bottom:.8rem}
.screen h3{font-size:clamp(1.5rem,5.5vw,2.1rem);line-height:1.15;margin:0 0 .6rem;text-wrap:balance}
.screen p{color:#cdb199;margin:0;font-size:1.05rem;max-width:22rem}
@media (max-width:44rem){.screen,.screen:nth-child(even){grid-template-columns:1fr;gap:1.6rem;text-align:center;justify-items:center}
  .screen:nth-child(even) .phone{order:0}.phone{width:min(16.5rem,72vw)}.screen p{margin:0 auto}}
/* Pinned screens. The stage stays in place over a track; each swipe snaps to the next mark, and then the screen fades in on
   its own, started by /assets/screens.js. Without the script, or with Reduce Motion, the screens stay the plain list above. */
.marks{display:none}
.js{scroll-snap-type:y mandatory}
/* Below the app screens the page scrolls freely: the glass section is taller than the screen, and strict snapping
   would pull it to its start or to the footer after every swipe. screens.js sets .free once that section has arrived. */
.js.free{scroll-snap-type:none}
/* While flying back to the top, nothing may catch the page on the way: no snapping at all. */
.js.flying{scroll-snap-type:none}
/* At least one screen tall, so its start can always reach the top of the screen; on a tall desktop it was shorter,
   and the page snapped to the last screen and then slid on to the end of the page. */
.js .light{min-height:100lvh;display:grid;align-content:center}
.js .hero,.js .light{scroll-snap-align:start}
.js .show{padding:0}
/* One mark per screen, no empty lead-in or lead-out: one swipe from the hero to screen 1, one from the last screen onward.
   The track height and the marks are written below from the number of screens (MARKS). */
/* lvh, the full screen with Safari's bar minimized: with svh each step was 40 px short of the screen on an iPhone,
   so the next section peeked in below the last screen. The phone itself stays sized by svh, so it fits when the bar is out. */
/*MARKS*/
.js .marks{display:block}
.js .marks i{position:absolute;left:0;right:0;height:100lvh;scroll-snap-align:start;scroll-snap-stop:always;pointer-events:none}
.js .stage{position:sticky;top:0;height:100lvh;overflow:hidden}
.js .stage .kicker{position:absolute;top:calc(1.4rem + env(safe-area-inset-top));left:0;right:0;margin:0;color:#f0c093;z-index:2;
  opacity:0;transform:translateY(2vh);transition:opacity .35s ease,transform .35s ease}
/* The heading arrives with the first swipe, together with screen 1, and leaves again when you scroll back to the top. */
.js .stage.live .kicker{opacity:1;transform:none;transition-duration:.8s}
.js .screens{position:relative;height:100%;max-width:none;padding:0;display:block}
.js .screen{position:absolute;inset:0;display:grid;align-content:center;justify-content:center;
  grid-template-columns:minmax(0,17rem) minmax(0,22rem);padding:3.5rem max(1.25rem,env(safe-area-inset-left)) 2rem}
.js .screen:nth-child(even){grid-template-columns:minmax(0,22rem) minmax(0,17rem)}
.js .phone{width:min(17rem,calc((100svh - 7rem) * .46))}
/* Leaving: quick and upward. Arriving: after a short pause, slow and from below. */
/* will-change: Safari prepares every screen's layers up front, so the first fade forward is as smooth as the way back. */
.js .screen .phone,.js .screen .say>*{will-change:opacity,transform;opacity:0;transform:translateY(5vh) scale(.98);transition:opacity .35s ease,transform .35s ease}
.js .screen.past .phone,.js .screen.past .say>*{transform:translateY(-5vh) scale(.98)}
.js .screen.on .phone,.js .screen.on .say>*{opacity:1;transform:none;transition-property:opacity,transform;transition-duration:.8s,1s;transition-timing-function:ease,cubic-bezier(.2,.8,.2,1)}
/* The words come first, top to bottom; the phone follows. Same order whichever side the phone is on. */
.js .screen.on .say .num{transition-delay:.1s}.js .screen.on .say h3{transition-delay:.2s}.js .screen.on .say p{transition-delay:.2s}.js .screen.on .phone{transition-delay:.5s}
@media (max-width:44rem){
  .js .screen,.js .screen:nth-child(even){grid-template-columns:1fr;gap:1.4rem;padding-top:4rem}
  .js .phone{width:min(17rem,76vw,calc((100svh - 15.5rem) * .46))}
  .js .screen h3{font-size:1.45rem}.js .screen p{font-size:1rem}}

.light{--g1:#e3c6ac;--g2:#c98f62;--gl:rgba(255,238,220,.42);--ge:rgba(255,255,255,.4);--gi:#24130b;--gm:#57392a;--gk:#6e3212;
  position:relative;overflow:hidden;padding:4.5rem 0 5rem;padding-bottom:calc(5rem + env(safe-area-inset-bottom));background:linear-gradient(180deg,var(--g1),var(--g2));color:var(--gi)}
@media (prefers-color-scheme:dark){.light{--g1:#3a1f13;--g2:#1b0f09;--gl:rgba(138,90,60,.3);--ge:rgba(255,238,220,.16);--gi:#fff6ea;--gm:#e3c6ac;--gk:#f0c093}}
.light::before{content:"";position:absolute;inset:0 0 auto;height:4rem;background:linear-gradient(#0c0603,transparent);opacity:.9}
.light .wrap{position:relative;z-index:1}.light .kicker{color:var(--gk)}
.blob{position:absolute;border-radius:50%;filter:blur(60px);opacity:.75}
.b1{width:min(22rem,70vw);height:min(22rem,70vw);left:-6rem;top:6rem;background:#8e5630}
.b2{width:min(18rem,60vw);height:min(18rem,60vw);right:-4rem;top:2rem;background:#f6e3c3}
.b3{width:20rem;height:20rem;left:40%;bottom:-8rem;background:#9a1912;opacity:.35}
.cards{display:grid;gap:.9rem;grid-template-columns:repeat(auto-fit,minmax(min(15rem,100%),1fr))}
.glass{background:var(--gl);border:1px solid var(--ge);border-radius:1.6rem;padding:1.2rem 1.3rem;
  -webkit-backdrop-filter:blur(22px) saturate(1.5);backdrop-filter:blur(22px) saturate(1.5);box-shadow:0 .6rem 2rem rgba(36,19,11,.12)}
.glass h3{margin:0 0 .35rem;font-size:1.08rem}.glass p{margin:0;color:var(--gm);font-size:1rem}
.cta{display:flex;align-items:center;gap:1rem 1.2rem;margin-top:1.6rem;flex-wrap:wrap}
.cta img{width:4.5rem;height:4.5rem;border-radius:1.05rem}.cta div{flex:1;min-width:11rem}
.cta .btn{background:#3a1f13;color:#fff6ea}
.cta .soon{background:transparent;border-color:var(--ge);color:var(--gi)}
@media (max-width:30rem){.cta{text-align:center;justify-content:center}.cta div{flex-basis:100%}}
@media (prefers-color-scheme:dark){.cta .btn{background:#f0c093;color:#24130b}}
.home footer .totop{border-color:rgba(255,238,220,.25);color:#fff6ea;background:rgba(255,238,220,.06)}
.home footer{background:#0c0603;color:#cdb199;border-color:rgba(255,238,220,.1);padding-bottom:calc(2.5rem + env(safe-area-inset-bottom))}.home footer a{color:#cdb199}

@supports (animation-timeline:view()){@media (prefers-reduced-motion:no-preference) and (min-width:62rem){
  .glass{animation:rise linear both;animation-timeline:view();animation-range:entry 0% entry 60%}
  @keyframes rise{from{opacity:0;transform:translateY(2rem)}to{opacity:1;transform:none}}}}
@media (prefers-reduced-motion:reduce){.steam{animation:none;opacity:.4;transform:translateY(-30%)}}
@media (prefers-reduced-transparency:reduce){.glass{-webkit-backdrop-filter:none;backdrop-filter:none;background:var(--g1)}.blob{display:none}}
"""

# ---- Content --------------------------------------------------------------------------------------------------

T = {'en': {}}

T['en']['ui'] = dict(
    nav=('Help', 'Privacy', 'Legal'), home='Home', skip='Skip to content', totop='Back to top',
    rights='© 2026 Linus and Jens Kleesiek', contact='Contact', soon='Coming soon to the App Store', get='Download on the App Store',
    desc='Roastfolio is a free iPhone app that remembers the grind size and dose that worked for each coffee, machine and grinder.')

T['en']['home'] = dict(
    title='Roastfolio: Coffee Log', h1='Roastfolio', sub='Remember every grind and dose.',
    lead='New bag of coffee, and you are back to guessing the grind. Or you had this one last spring and loved it, but was it 2.4 or 3.1? Write it down in Roastfolio. Next time you buy that coffee, you just look it up.',
    show_kicker='Inside the app',
    # Headlines as in the App Store pictures (AppStore/pictures.sh in the app).
    screens=[('1', 'All your coffees', 'Every bag you bought, with its photo, on one shelf.'),
             ('2', 'The settings that worked', 'Grind, dose, time and taste, for each machine and grinder.'),
             ('3', 'What grinder settings did you use?', 'Slide the loupe over the grounds, on your grinder’s own scale.'),
             ('4', '18 grams. Or 18.5?', 'Pull the coffee up in the portafilter, to a tenth of a gram if you like.'),
             ('5', 'Extraction time measured', 'Turn the hand of the stopwatch to note how long the shot ran.'),
             ('6', 'And how much espresso?', 'Note what ended up in the glass. The brewing factor follows from it.'),
             ('7', 'So, was it any good?', 'Rate it and note how it tasted, so the next bag starts where this one ended.')],
    cards_kicker='Made for more than one grinder',
    features=[('Made for espresso', 'Grind, dose, time and how much espresso you got. For filter or French press, just note the grind and the dose.'),
              ('Machines and grinders', 'Add as many as you have. Every grinder has its own scale, and the same coffee can have different settings on each.'),
              ('Private by design', 'No account, no ads, no tracking. Your coffees stay on your iPhone unless you turn on iCloud Sync.'),
              ('Backup and share', 'Export a backup whenever you like, or send a friend a picture of a coffee with its settings.'),
              ('Grams or ounces', 'In English and German, for iPhone with iOS 26 or later.')],
    free=('Free', 'No purchases, no subscription, no ads.'))
assert len(T['en']['home']['screens']) == SCREENS, 'one text per screenshot'
CSS = CSS.replace('/*MARKS*/', f'.js .track{{position:relative;height:calc({SCREENS} * 100lvh)}}\n'
                  + ''.join(f'.js .marks i:nth-child({n + 1}){{top:{n * 100}lvh}}' for n in range(SCREENS)))
T['en']['help'] = ('Help and contact', [
    ('Move to a new iPhone', 'Turn on iCloud Sync in Settings on both iPhones, then close and reopen the app. Or export a backup and import it on the new iPhone.'),
    ('Back up your coffees', 'Open Settings, then Manage data, then Export backup. The file is a JSON file that you save where you like. To restore it, choose Import backup in the same place.'),
    ('My coffees do not sync', 'Check that both iPhones use the same iCloud account and that iCloud has free space. A change to the switch counts from the next start of the app.'),
    ('My grinder has another scale', 'Open Settings, then Equipment, and choose your grinder. Under Scale, set the smallest value, the largest value and the step.'),
    ('I don’t note time or amount', 'Open Settings, then Dose and brewing, and turn off Extraction time or Brewing factor. You can also set your usual dose, time and factor there.'),
    ('Need more help? Write us', SUPPORTTAG + '. Please say which iPhone and which version you use. You find the version in the app under Settings.')])
T['en']['privacy'] = ('Privacy policy', [
    ('In short', 'Roastfolio has no account, no ads and no tracking. We never get your coffees or photos.'),
    ('What the app stores', 'The coffees, photos, ratings, brewing values, machines and grinders you enter, and your settings. They are stored on your iPhone, which also includes them in your own iPhone backups if you make them.'),
    ('iCloud Sync', 'Sync is off until you turn it on. Then all of it except your settings is also stored in your private iCloud, which is run by Apple. We cannot see it. <a href="https://www.apple.com/legal/privacy/">Apple’s privacy policy</a> applies there. If you switch it off, the data already in iCloud stays there.'),
    ('Camera and photos', 'The camera is used only when you take a photo in the app, for example of a bag or a grinder. The app sees only the pictures you choose. It asks before saving a shared picture to your photos.'),
    ('Sharing and backups', 'A picture or backup leaves the app only when you share or export it (Settings, Manage data, Export backup), and goes where you send it. You are responsible for the safekeeping of exported files.'),
    ('Deleting', 'Delete single coffees or all of them in the app. With iCloud Sync on, they are deleted there too. Deleting the app removes its data from the iPhone, but not from iCloud. To delete everything there, including your machines and grinders, open iCloud storage in the iPhone’s Settings and delete the data of Roastfolio.'),
    ('If you write to us', 'We use your email address and message only to answer you, and delete them when they are no longer needed. Our email provider processes them for us. The legal basis is Art. 6(1)(f) GDPR: our interest in answering you.'),
    ('This website', 'No cookies, no tracking. The site has two small scripts: one runs the screen animation on the home page, the other turns our email address into a link. Neither sends anything. GitHub Pages, a service of GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA, delivers the pages for us. To do so, GitHub processes connection data such as your IP address, the time, the page requested and your browser, and keeps it in log files for security reasons. The legal basis is Art. 6(1)(f) GDPR: our interest in a website that works and is safe. GitHub processes this data in the USA. GitHub is certified under the EU-U.S. Data Privacy Framework, which is the basis for the transfer under Art. 45 GDPR. Details are in the <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub General Privacy Statement</a>.'),
    ('Your rights', 'You can ask what we hold about you, get a copy, and have it corrected, deleted or restricted. You can object to its use. You can also complain to a data protection authority. We make no automated decisions about you. We cannot look up, change or delete what is in the app, because we never receive it. You can do that yourself in the app.'),
    ('Children', 'We receive no data from the app, so none from children either.'),
    ('Changes', f'If the app starts to handle data differently, we update this page first. Last changed: {DATE["en"]}.'),
    ('Who is responsible', WHO + (f', {WHERE}' if WHERE else '') + ', ' + MAILTAG)])
T['en']['legal'] = ('Legal', [
    ('Contact', f'<address>{WHO}<br>' + (f'{WHERE}<br>' if WHERE else '') + MAILTAG + '</address>'),
    ('Copyright', '© 2026 Linus and Jens Kleesiek. All rights reserved. Your coffees, photos and notes belong to you.'),
    ('Liability', 'Roastfolio is free, and we make it with care. Still, something can go wrong. We cannot promise that the app always works or that nothing ever gets lost, so export a backup now and then (Settings, Manage data, Export backup). You are responsible for your data.'),
    ('', 'The numbers in the app are notes, not instructions. For your machine and your grinder, follow what the manufacturer says.'),
    ('', 'As far as the law allows, we are not liable for damage caused by using the app, for example lost data or a broken machine. iCloud Sync is provided by Apple and depends on your device and account settings.'),
    ('', 'This does not apply to damage we cause on purpose or through gross negligence, to injury to life, body or health, or where the law says we must be liable.'),
    ('Trademarks', 'Apple, iPhone, iCloud and App Store are trademarks of Apple Inc., registered in the U.S. and other countries.')])
PAGES = {'home': 'index.html', 'help': 'help.html', 'privacy': 'privacy.html', 'legal': 'legal.html'}


def url(kind):
    return '/' if kind == 'home' else '/' + PAGES[kind][:-5]


def page(kind):
    lang = 'en'
    ui = T[lang]['ui']
    draft = f'<p class="draft">Draft, do not publish. Missing: {", ".join(MISSING)}</p>' if MISSING else ''
    if kind == 'home':
        c = T[lang]['home']
        title, desc = c['title'], ui['desc']
        button = (f'<a class="btn" href="{html.escape(APP_STORE_URL)}">{ui["get"]}</a>' if APP_STORE_URL
                  else f'<span class="soon">{ui["soon"]}</span>')
        def phone(n, h):
            if (HERE / 'assets' / 'screens' / f'{n}.jpg').exists():
                return f'<img src="/assets/screens/{n}.jpg" width="640" height="1391" alt="Roastfolio screen: {h}" decoding="async">'
            return '<span class="ph">Screenshot missing. Run tools/screenshots.sh</span>'
        rows = ''.join(f'<li class="screen"><div class="phone">{phone(n, h)}</div><div class="say"><span class="num">0{n}</span><h3>{h}</h3><p>{t}</p></div></li>' for n, h, t in c['screens'])
        cards = ''.join(f'<div class="glass"><h3>{h}</h3><p>{t}</p></div>' for h, t in c['features'])
        body = (f'<section class="show" aria-labelledby="show-h"><div class="track"><div class="stage"><p class="kicker" id="show-h">{c["show_kicker"]}</p><ul class="screens">{rows}</ul></div><div class="marks" aria-hidden="true">{"<i></i>" * len(c["screens"])}</div></div></section>'
                f'<section class="light" aria-labelledby="cards-h"><div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>'
                f'<div class="wrap"><p class="kicker" id="cards-h">{c["cards_kicker"]}</p><div class="cards">{cards}</div>'
                f'<div class="glass cta"><img src="/assets/icon-512.png" width="88" height="88" alt=""><div><h3>Roastfolio · {c["free"][0]}</h3><p>{c["free"][1]}</p></div>{button}</div></div></section>')
        heading = ''
        hero = (f'<section class="hero"><div class="hero-in"><div class="mark"><div class="cupbox" aria-hidden="true"><img class="cup" src="/assets/cup.jpg" width="900" height="758" alt="">'
                f'<span class="steam s1"></span><span class="steam s2"></span><span class="steam s3"></span></div><div class="title"><h1>{c["h1"]}</h1><p class="sub">{c["sub"]}</p></div></div>'
                f'<p class="lead">{c["lead"]}</p><p>{button}</p></div></section>')
    else:
        h1, parts = T[lang][kind]
        title, desc, heading, hero = f'{h1} · Roastfolio', f'{h1}: Roastfolio', f'<h1>{h1}</h1>', ''
        body = ''.join((f'<h2>{h}</h2>' if h else '') + (f'{t}' if t.startswith('<address') else f'<p>{t}</p>') + '\n' for h, t in parts)
    path = url(kind)
    nav = ''.join(f'<a href="{url(k)}"{" aria-current=page" if k == kind else ""}>{n}</a>'
                  for k, n in zip(('help', 'privacy', 'legal'), ui['nav']))
    home = url('home')
    return f'''<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="format-detection" content="telephone=no"><meta name="apple-mobile-web-app-title" content="Roastfolio">
<title>{title}</title><meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{SITE}{path}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{html.escape(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="{SITE}{path}"><meta property="og:image" content="{SITE}/assets/icon-512.png">
<meta name="apple-itunes-app" content="app-id=0"><meta name="theme-color" content="{"#1c0d06" if kind == "home" else "#f4e8d8"}"><meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<style>{CSS}</style>{'<script src="/assets/screens.js"></script>' if kind == "home" else '<script src="/assets/mail.js" defer></script>'}</head>
<body class="{"home" if kind == "home" else "page"}"><a href="#main" style="position:absolute;left:-999px">{ui["skip"]}</a>
<header class="top" id="top" tabindex="-1"><div class="wrap"><a class="brand" href="{home}"><img src="/assets/icon-512.png" width="32" height="32" alt="">Roastfolio</a>
<nav aria-label="Main">{nav}</nav></div></header>
<main id="main">{(f'<div class="wrap">{draft}</div>' if draft else '') + hero + body if kind == "home" else f'<div class="wrap">{draft}{heading}{body}</div>'}</main>
<footer><p class="fly"><a class="totop" href="#top"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>{ui["totop"]}</a></p>
<div class="wrap"><span>{ui["rights"]}</span><span><a href="{url('help')}">{ui["contact"]}</a></span></div></footer>
</body></html>
'''


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)
    for kind, name in PAGES.items():
        text = page(kind)
        if not APP_STORE_URL:
            text = text.replace('<meta name="apple-itunes-app" content="app-id=0">', '')
        (OUT / name).write_text(text)
    shutil.copytree(HERE / 'assets', OUT / 'assets', ignore=shutil.ignore_patterns('icon-1024.png'))
    pages = [SITE + url(k) for k in PAGES]
    (OUT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                                     + ''.join(f'<url><loc>{p}</loc></url>\n' for p in pages) + '</urlset>\n')
    (OUT / 'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n' if not MISSING else 'User-agent: *\nDisallow: /\n')
    (OUT / 'CNAME').write_text('roastfolio.coffee\n')
    (OUT / '.nojekyll').write_text('')
    (OUT / '404.html').write_text(page('help').replace('<h1>Help and contact</h1>', '<h1>Page not found</h1><p><a href="/">Back to Roastfolio</a></p>'))
    print('Built', len(PAGES), 'pages in', OUT)
    if MISSING:
        print('Only a draft. Missing:', ', '.join(MISSING), '(contact.txt, or tools/screenshots.sh for screenshots)')


main()

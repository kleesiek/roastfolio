// Pins the app screens: each swipe snaps to the next mark, and once the page has come to rest, that screen fades in.
// Off with Reduce Motion. Loaded in <head>, so the pinned mode is set before the first paint and the plain list never flashes up.
// Add ?timing to the address to see, per screen change, how long the swipe took and the pause before the fade (for a phone).
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js');
  document.addEventListener('DOMContentLoaded', () => {
    const track = document.querySelector('.track');
    const screens = [...document.querySelectorAll('.screen')];
    const stage = document.querySelector('.stage');
    const after = document.querySelector('.light');
    // Snap from the hero through the app screens to the start of the next section; from there on, scroll freely.
    // Scrolling back up past that start turns snapping on again, so one swipe brings back the last screen.
    // On a large screen that section and the footer can be shorter than the screen: then the end of the page counts.
    const free = () => document.documentElement.classList.toggle('free', after.getBoundingClientRect().top <= 1 ||
      scrollY + innerHeight >= document.documentElement.scrollHeight - 1);
    const step = () => document.querySelector('.marks i').offsetHeight;  // one screen of scrolling per app screen
    const REST = 90;  // ms without scroll events = the page has come to rest (fallback where 'scrollend' is missing)

    // Decode all screenshots up front, so none is still loading while it fades in.
    for (const img of document.querySelectorAll('.screen img')) img.decode().catch(() => {});

    let shown = -2, moved = 0, last = 0, timer = 0, log = null;

    // Where the page is: index of the mark it rests on, -1 before the track, screens.length after it, or null between marks.
    const where = () => {
      const top = track.getBoundingClientRect().top, h = step(), at = -top / h;
      if (top > 1) return -1;
      // Past the last mark: like before the first, nothing shows. The last screen leaves the moment the section moves on,
      // just as screen 1 arrives only once the section has pinned. One swipe each way, no empty screen in between.
      if (at > screens.length - 1 + 0.08) return screens.length;
      const n = Math.round(at);
      return Math.abs(at - n) < 0.08 ? n : null;
    };

    // active: the screen to show, or null while moving. pastBelow: screens below this index have left upward.
    const set = (active, pastBelow = active) => {
      shown = active;
      const box = track.getBoundingClientRect();
      stage.classList.toggle('live', box.top <= 1 && box.bottom > innerHeight * 0.5);
      screens.forEach((screen, index) => {
        screen.classList.toggle('on', index === active);
        screen.classList.toggle('past', index < pastBelow);
      });
    };

    // At rest: show the screen of this mark. Started from the same moment every time, so every swipe feels the same.
    const settle = how => {
      clearTimeout(timer);
      land();
      if (flying) return;  // still on the way up: nothing fades in until it has landed
      free();
      const n = where();
      if (n === null) return;
      if (n !== shown) {
        if (log && moved) log(n, last - moved, performance.now() - last, how);
        set(n);
      }
      moved = 0;
    };

    // Moving: the current screen leaves at once, and nothing new starts until the page rests again.
    addEventListener('scroll', () => {
      last = performance.now();
      if (!moved) moved = last;
      free();
      if (shown !== null && shown >= 0 && shown < screens.length && where() !== shown) {
        const forward = -track.getBoundingClientRect().top / step() > shown;
        set(null, forward ? shown + 1 : shown);
      }
      clearTimeout(timer);
      timer = setTimeout(settle, REST, 'timer');
    }, { passive: true });
    // Back to top: fly up in one smooth glide. Snapping is off on the way, so neither the app screens nor the hero
    // catch the page, and no screen fades in while it passes. At the top, focus goes to the header for the keyboard.
    // (Without this script the link is a plain #top anchor, which the browser scrolls on its own.)
    let flying = null;
    const land = () => {
      if (!flying || scrollY > 1) return;
      document.documentElement.classList.remove('flying');
      flying.classList.remove('away');
      flying = null;
      document.getElementById('top').focus({ preventScroll: true });
    };
    for (const link of document.querySelectorAll('.totop')) link.addEventListener('click', event => {
      event.preventDefault();
      flying = link;
      link.classList.add('away');
      document.documentElement.classList.add('flying');
      scrollTo({ top: 0, behavior: 'smooth' });
      if (scrollY <= 1) land();
    });
    addEventListener('scroll', () => { if (flying) clearTimeout(timer); }, { passive: true });

    if ('onscrollend' in window) addEventListener('scrollend', () => settle('scrollend'));
    addEventListener('resize', () => settle('resize'));
    settle('load');

    if (new URLSearchParams(location.search).has('timing')) {
      const box = document.createElement('pre');
      box.style.cssText = 'position:fixed;z-index:9;left:8px;right:8px;bottom:calc(5rem + env(safe-area-inset-bottom));margin:0;padding:6px 8px;' +
        'font:11px/1.35 ui-monospace,monospace;color:#fff;background:rgba(0,0,0,.72);border-radius:8px;pointer-events:none;white-space:pre-wrap';
      document.body.append(box);
      const lines = [];
      const head = () => `scrollend: ${'onscrollend' in window ? 'yes' : 'no (timer)'}  viewport ${innerHeight}px, step ${step()}px`;
      // swipe: from the first scroll step to the last one (your finger plus the snap; a trackpad glides for a second).
      // pause: from the last scroll step to the start of the fade. This is the part the page sets, and it should stay small.
      log = (n, swipe, pause, how) => {
        lines.unshift(`${n < 0 ? 'hero    ' : n >= screens.length ? 'after   ' : 'screen ' + (n + 1)}  swipe ${String(Math.round(swipe)).padStart(4)} ms  pause ${String(Math.round(pause)).padStart(3)} ms  (${how})`);
        box.textContent = head() + '\n' + lines.slice(0, 8).join('\n');
      };
      box.textContent = head();
    }
  });
}

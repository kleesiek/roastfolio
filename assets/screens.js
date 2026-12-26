// Pins the app screens: each swipe snaps to the next mark, then that screen fades in. Off with Reduce Motion.
// Loaded in <head>, so the pinned mode is set before the first paint and the plain list never flashes up.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js');
  document.addEventListener('DOMContentLoaded', () => {
    const track = document.querySelector('.track');
    const screens = [...document.querySelectorAll('.screen')];
    const marks = [...document.querySelectorAll('.marks i')];
    const stage = document.querySelector('.stage');
    const ratio = new Map();

    // The heading shows from the first swipe on: once the track is more than half a screen past the top.
    const heading = () => stage.classList.toggle('live', track.getBoundingClientRect().top < -innerHeight / 2);
    addEventListener('scroll', heading, { passive: true });
    addEventListener('resize', heading);
    heading();

    const show = () => {
      let active = -1;
      marks.forEach((mark, index) => { if ((ratio.get(mark) || 0) >= 0.6) active = index; });
      // Between marks, or before or after the track: nothing shows. Past the middle of the track, all have left upward.
      const beyond = active < 0 && track.getBoundingClientRect().top < -track.offsetHeight / 2;
      screens.forEach((screen, index) => {
        screen.classList.toggle('on', index === active);
        screen.classList.toggle('past', active >= 0 ? index < active : beyond);
      });
    };

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) ratio.set(entry.target, entry.intersectionRatio);
      show();
    }, { threshold: [0, 0.6, 1] });
    marks.forEach(mark => observer.observe(mark));
  });
}

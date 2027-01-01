// The header's film. The still is always there first, and stays for anyone who asks their device for less motion or to save data.
const film = document.querySelector('.sky video'), button = document.getElementById('still');
const calm = matchMedia('(prefers-reduced-motion: reduce)'), saving = navigator.connection?.saveData;
const ICON = { pause: 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z', play: 'M8 5l11 7-11 7z' };
let stopped = calm.matches || saving, seen = true;

function show() {
  button.hidden = false;
  button.setAttribute('aria-label', stopped ? 'Play the film' : 'Pause the film');
  button.querySelector('path').setAttribute('d', stopped ? ICON.play : ICON.pause);
}
function run() {
  show();
  if (stopped || !seen) { film.pause(); return; }
  if (!film.src) film.src = matchMedia('(max-aspect-ratio: 1/1)').matches ? film.dataset.phone : film.dataset.large;
  film.play().catch(() => { stopped = true; show(); }); // a browser that won't start it by itself leaves the still, and the button
}
film.addEventListener('playing', () => film.classList.add('on'), { once: true });
button.addEventListener('click', () => { stopped = !stopped; run(); });
calm.addEventListener('change', () => { stopped = calm.matches; run(); });
new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(film); // not while it is scrolled away

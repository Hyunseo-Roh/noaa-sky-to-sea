/* Sky to sea: a callout on a drawing (or its line in the key, on a phone) opens its card in place.
   One card at a time; Escape, the close button or a click outside closes it and puts focus back. */
(() => {
  const controls = [...document.querySelectorAll('.dsc button[aria-controls]')];
  const cards = new Map();
  controls.forEach((b) => {
    const id = b.getAttribute('aria-controls');
    if (!cards.has(id)) cards.set(id, { card: document.getElementById(id), buttons: [] });
    cards.get(id).buttons.push(b);
  });
  let open = null;   // { id, from }
  const set = (id, on) => {
    const c = cards.get(id);
    c.card.hidden = !on;
    c.buttons.forEach((b) => b.setAttribute('aria-expanded', on ? 'true' : 'false'));
  };
  const close = (focus) => {
    if (!open) return;
    const { id, from } = open; open = null;
    set(id, false);
    if (focus) from.focus();
  };
  // An open card stays on the chapter's screen: it hangs below its label, or above it when there is more room there,
  // and moves only as far as it must to stay clear of the chapter bar and the edges of the screen.
  const wide = matchMedia('(min-width: 761px)');
  const place = (card) => {
    card.style.top = card.style.bottom = card.style.translate = '';
    if (!wide.matches || card.hidden) return;
    const sec = card.closest('.dsc'); const bar = document.querySelector('.cnav');
    if (!sec) return;
    const s = sec.getBoundingClientRect();
    const lo = Math.max(bar ? bar.getBoundingClientRect().bottom : 0, s.top) + 16;
    const hi = Math.min(innerHeight, s.bottom) - 16;
    const over = (r) => Math.max(0, lo - r.top) + Math.max(0, r.bottom - hi);
    let r = card.getBoundingClientRect();
    if (over(r) > 0) {
      const up = getComputedStyle(card).bottom !== 'auto' && getComputedStyle(card).top === 'auto';
      if (up) { card.style.bottom = 'auto'; card.style.top = '30px'; } else { card.style.top = 'auto'; card.style.bottom = '30px'; }
      const r2 = card.getBoundingClientRect();
      if (over(r2) >= over(r)) { card.style.top = card.style.bottom = ''; } else r = r2;
      r = card.getBoundingClientRect();
    }
    let dx = 0, dy = 0;
    const right = document.documentElement.clientWidth - 16;
    if (r.right > right) dx = right - r.right;
    if (r.left + dx < 16) dx = 16 - r.left;
    if (r.bottom > hi) dy = hi - r.bottom;
    if (r.top + dy < lo) dy = lo - r.top;
    if (dx || dy) card.style.translate = Math.round(dx) + 'px ' + Math.round(dy) + 'px';
  };
  const show = (id, from) => { close(false); set(id, true); open = { id, from }; place(cards.get(id).card); };
  cards.forEach(({ card, buttons }, id) => {
    buttons.forEach((b) => b.addEventListener('click', () => (open && open.id === id ? close(false) : show(id, b))));
    card.querySelector('.card-x').addEventListener('click', () => close(true));
  });
  // On narrower screens a label that would run past the edge of the drawing turns to the other side of its dot.
  const callouts = [...document.querySelectorAll('.dsc .stage .co')];
  callouts.forEach((c) => { c.dataset.side0 = c.dataset.side; });
  const phone = matchMedia('(max-width: 760px)');   // on a phone the drawing shows numbered dots only
  const fit = () => {
    callouts.forEach((c) => {
      c.dataset.side = c.dataset.side0;
      if (phone.matches) return;
      const b = c.querySelector('.co-b').getBoundingClientRect();
      if (!b.width) return;
      const s = c.closest('.stage').getBoundingClientRect();
      const right = Math.min(s.right, document.documentElement.clientWidth) - 8;
      if (c.dataset.side0 === 'r' && b.right > right) c.dataset.side = 'l';
      else if (c.dataset.side0 === 'l' && b.left < Math.max(s.left, 0) + 8) c.dataset.side = 'r';
    });
    if (phone.matches) return;
    // two labels that meet on a narrow drawing: turn one of them to the other side of its dot, if it still fits
    const rect = (c) => c.querySelector('.co-b').getBoundingClientRect();
    const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const fits = (c) => { const r = rect(c), s = c.closest('.stage').getBoundingClientRect(); return r.left >= s.left + 8 && r.right <= Math.min(s.right, document.documentElement.clientWidth) - 8; };
    document.querySelectorAll('.dsc .stage').forEach((st) => {
      const cs = [...st.querySelectorAll('.co')].filter((c) => rect(c).width);
      for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
        if (!hit(rect(cs[i]), rect(cs[j]))) continue;
        for (const c of [cs[i], cs[j]]) {
          const was = c.dataset.side;
          c.dataset.side = was === 'r' ? 'l' : 'r';
          if (fits(c) && !cs.some((o) => o !== c && hit(rect(c), rect(o)))) break;
          c.dataset.side = was;
        }
      }
    });
  };
  fit();
  addEventListener('resize', fit);
  if (document.fonts) document.fonts.ready.then(fit);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) close(true); });
  document.addEventListener('click', (e) => {
    if (!open) return;
    const c = cards.get(open.id);
    if (c.card.contains(e.target) || c.buttons.some((b) => b.contains(e.target))) return;
    close(false);
  });
})();

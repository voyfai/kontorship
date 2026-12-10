// The Name chapter's segments (Collins' split stories block, stories.md): four bars for the four
// Kontore, driving the printed wool through its own radios, so ClothStage and name-cloth.ts never
// change (Proof B rulings, 9 Dec 2026). The clock sets a radio and sends the change event the cloth
// already listens for, which prints that city at full ink (owner, design-review: "Change the name,
// mark and history together at full ink").
//
// Decision 9 (owner, 9 Dec 2026: "yes keep the tour with Pause"): one pass of 8 s per city with Pause.
// - Collins: an 8 s linear clock per slide that starts on mount, loops for ever, and has no Pause; it
//   stops drawing off screen, in a hidden tab and under its menu or a sheet, then jumps to wall-clock
//   time. Ours plays one pass, London to Novgorod, and has a Pause (WCAG 2.2.2: anything that moves
//   for more than 5 s). It stands still, and resumes where it stopped, while the opening is playing,
//   while the stage is less than half in view, in a hidden tab, with the contents menu or a sheet
//   open, and while the pointer moves or keyboard focus rests inside the block (except on the
//   toggle, so Play and Replay answer at once).
// - Only `waiting` becomes `running` by itself, once the opening has ended (the loader's
//   loader-out, or loading gone) and half the stage is in view; a return from the back-forward
//   cache, where the opening plays again, holds it the same way. Nothing restarts a chosen or ended
//   wool on its own: only the reader's own Play or Replay does.
// - Any choice of a city (a segment, a post, the arrow keys in the posts, a phone tap zone) stops
//   the pass for good: the bars show that city alone.
// - At the end it rests on Novgorod with every bar full, and the toggle offers Replay.
// - Reduced motion and forced colours: manual only, with no toggle (owner, design-review: "Show
//   the finished state immediately ... with reduced motion").
// - Phones: a tap on the wool goes back from its left third and on from its right two thirds
//   (Collins' tap zones), but a tap on a post is that post's own choice: no overlay covers the
//   stage, so the posts and the wool keep their touches.
// - The fill is a rAF loop, not a CSS or Web Animation: a finite animation held paused would keep
//   check-brand's settleOpening waiting for its 6 s cap on every page.
// - State is #history[data-story-state] (waiting, running, held, chosen, ended), never a class on
//   <html> (check-opening.mjs wants the root's class to be js only).
// Manual only (not chosen; decision 9 kept the tour) would be AUTO = '' in SplitStory.astro. Without data-story-auto this
// script starts and stays `chosen`, the toggle never shows, and no observer or clock runs.

const section = document.querySelector<HTMLElement>('[data-stories]');
const stage = section?.querySelector<HTMLElement>('.cloth__stage');
const nav = section?.querySelector<HTMLElement>('[data-story-nav]');

if (section && stage && nav) {
  type State = 'waiting' | 'running' | 'held' | 'chosen' | 'ended';
  const PER_CITY = 8000; // Collins: 8 s a slide, linear
  const root = document.documentElement;
  const body = document.body;
  const block = section.querySelector<HTMLElement>('.history-split') ?? section;
  const segments = [...nav.querySelectorAll<HTMLButtonElement>('[data-story-city]')];
  const radios = segments.map(segment => stage.querySelector<HTMLInputElement>(`input[data-post="${segment.dataset.storyCity}"]`)!);
  const toggle = nav.querySelector<HTMLButtonElement>('[data-story-toggle]')!;
  const label = toggle.querySelector('[data-toggle-label]')!;
  const auto = section.hasAttribute('data-story-auto');
  const manualOnly = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  const phone = matchMedia('(max-width: 760px)');
  const last = segments.length - 1;

  let state: State = 'chosen';
  let current = Math.max(0, radios.findIndex(radio => radio.checked));
  let elapsed = 0;   // inside the current city, in ms of reading time
  let frame = 0;
  let then = 0;
  // What holds the clock just now. It runs only while this is empty.
  const holds = new Set<string>();

  const fill = (i: number) => (state === 'ended' ? 1
    : state === 'chosen' ? Number(i === current)
    : i < current ? 1 : i === current ? Math.min(1, elapsed / PER_CITY) : 0);
  function paint() {
    segments.forEach((segment, i) => {
      segment.style.setProperty('--fill', String(fill(i)));
      if (i === current) segment.setAttribute('aria-current', 'true');
      else segment.removeAttribute('aria-current');
    });
  }
  function syncToggle() {
    toggle.hidden = !auto || manualOnly.matches;
    const playing = state === 'waiting' || state === 'running';
    toggle.toggleAttribute('data-playing', playing);
    label.textContent = (playing ? toggle.dataset.pause : state === 'ended' ? toggle.dataset.replay : toggle.dataset.play)!;
  }
  function setState(next: State) {
    state = next;
    section!.dataset.storyState = next;
    syncToggle();
    paint();
    schedule();
  }

  // The wool shows a city through its own radio. The event is not trusted, which is how the change
  // listener below tells the clock's steps from the reader's choices.
  function show(i: number) {
    current = i;
    const radio = radios[i];
    if (!radio.checked) {
      radio.checked = true;
      radio.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
  // A reader's choice: that city, and the pass is over.
  function choose(i: number) {
    elapsed = 0;
    show(i);
    setState('chosen');
  }

  // ---- The clock ----
  const canRun = () => state === 'running' && holds.size === 0;
  function tick(now: number) {
    frame = 0;
    if (!canRun()) return;
    // At most 100 ms a frame: a stalled frame never skips a city.
    elapsed += Math.min(100, Math.max(0, now - then));
    then = now;
    if (elapsed >= PER_CITY) {
      if (current < last) {
        elapsed = 0;
        show(current + 1);
        paint();
      } else {
        elapsed = PER_CITY;
        setState('ended');
        return;
      }
    } else segments[current].style.setProperty('--fill', String(elapsed / PER_CITY));
    frame = requestAnimationFrame(tick);
  }
  function schedule() {
    if (canRun()) {
      if (!frame) {
        then = performance.now();
        frame = requestAnimationFrame(tick);
      }
    } else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }
  function hold(reason: string, on: boolean) {
    if (on) holds.add(reason);
    else holds.delete(reason);
    if (!on) begin();
    schedule();
  }
  // A wool the browser put back on another city: on a Back without the back-forward cache, Chrome
  // restores the checked radio after this script has run (name step probe, 9 Dec 2026), and sends
  // no change, so the cloth would still print London over the restored post. That city is the
  // reader's earlier choice: print it and let the reader go on from there.
  function restored() {
    const i = radios.findIndex(radio => radio.checked);
    if (i < 0 || i === current) return;
    current = i;
    elapsed = 0;
    radios[i].dispatchEvent(new Event('change', { bubbles: true }));
    setState('chosen');
  }
  addEventListener('pageshow', restored);
  // Waiting becomes running once the opening has ended and the stage is half in view. Nothing else
  // starts the pass by itself.
  function begin() {
    if (state !== 'waiting') return;
    restored();
    if (state === 'waiting' && !holds.has('opening') && !holds.has('away')) setState('running');
  }

  // ---- The reader ----
  segments.forEach((segment, i) => segment.addEventListener('click', () => choose(i)));
  // A post, by pointer, touch or the arrow keys (a trusted change), is a choice too.
  stage.addEventListener('change', event => {
    if (!(event.target instanceof HTMLInputElement) || !radios.includes(event.target)) return;
    if (event.isTrusted) choose(radios.indexOf(event.target));
    else paint();
  });
  // Collins' tap zones, on phones: the left third back, the right two thirds on, round the four.
  // A tap on a post is that post's own choice, so it is left alone.
  stage.addEventListener('click', event => {
    if (!phone.matches || (event.target instanceof Element && event.target.closest('.post__btn'))) return;
    const box = stage.getBoundingClientRect();
    const step = event.clientX - box.left < box.width / 3 ? -1 : 1;
    choose((current + step + segments.length) % segments.length);
  });
  toggle.addEventListener('click', () => {
    if (state === 'waiting' || state === 'running') setState('held');
    else if (state === 'ended') {
      // Replay: London again, the bars empty.
      elapsed = 0;
      show(0);
      setState('running');
    } else {
      // Play, from the city on the wool: a held pass where it stopped, a chosen city from its start.
      if (state === 'chosen') elapsed = 0;
      setState('running');
    }
  });

  nav.hidden = false;
  // A wool the browser put back on another city (a form restored on Back), a page that asks for no
  // pass, and reduced motion or forced colours: the reader chooses.
  setState(auto && !manualOnly.matches && current === 0 ? 'waiting' : 'chosen');

  if (auto) {
    manualOnly.addEventListener('change', () => {
      if (manualOnly.matches && state !== 'chosen') {
        elapsed = 0;
        setState('chosen');
      } else syncToggle();
    });

    // The opening: from the page's first paint until the paper lifts (loader-out), or until loading
    // goes if it never lifts (a hidden tab, the safety timers). Watched on the root's class, so the
    // opening a back-forward cache return plays again holds the clock as well.
    // Half the stage in view (Collins stops drawing off screen). The stage fits every screen we
    // support, so half of it is always reachable. Held until the observer has looked.
    holds.add('away');
    const opening = () => root.classList.contains('loading') && !root.classList.contains('loader-out');
    new MutationObserver(() => hold('opening', opening())).observe(root, { attributes: true, attributeFilter: ['class'] });
    hold('opening', opening());
    new IntersectionObserver(([entry]) => hold('away', entry.intersectionRatio < .5), { threshold: [0, .5] }).observe(stage);

    document.addEventListener('visibilitychange', () => hold('hidden', document.hidden));
    hold('hidden', document.hidden);

    // The contents menu, and any sheet (the story, the gallery, its zoom): sheets.ts marks the page
    // behind with body[data-page-back] while one is open.
    const menus = [...document.querySelectorAll<HTMLDetailsElement>('.folio-contents')];
    for (const menu of menus) menu.addEventListener('toggle', () => hold('menu', menus.some(m => m.open)));
    new MutationObserver(() => hold('sheet', Boolean(body.dataset.pageBack))).observe(body, { attributes: true, attributeFilter: ['data-page-back'] });

    // The pointer, moving inside the block: the same "deliberate" test as the wool's post preview
    // (name-cloth.ts), so the block scrolling under a resting mouse does not stop it. Touch never
    // holds it: a tap is a choice or a scroll.
    // The toggle is the exception, as for focus: a pointer on Play or Replay lets the pass run.
    block.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch' || !(event.movementX || event.movementY)) return;
      hold('pointer', !(event.target instanceof Node && toggle.contains(event.target)));
    });
    block.addEventListener('pointerleave', () => hold('pointer', false));
    // Keyboard focus inside the block, except on the toggle itself, so Pause and Play answer at
    // once. A mouse click's focus does not match :focus-visible and never holds it.
    block.addEventListener('focusin', event => {
      const target = event.target as Element;
      hold('focus', target !== toggle && target.matches(':focus-visible'));
    });
    block.addEventListener('focusout', event => {
      if (!(event.relatedTarget instanceof Node && block.contains(event.relatedTarget))) hold('focus', false);
    });

    addEventListener('pagehide', () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    });
    addEventListener('pageshow', event => {
      if (!event.persisted) return;
      hold('hidden', document.hidden);
      hold('opening', opening());
    });
  }
}

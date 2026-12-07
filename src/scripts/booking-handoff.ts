export async function followBooking(event: MouseEvent, plate: HTMLElement, shipment: HTMLInputElement) {
  const root = document.documentElement;
  const source = document.querySelector<SVGUseElement>('#buying-pool use[data-model="member"]');
  const target = plate.querySelector<SVGUseElement>('use[data-model="member"]');
  const part = document.querySelector<SVGGElement>('#member-container');
  const portal = plate.closest<HTMLElement>('#member-portal');
  const allowsMotion = matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)').matches;
  const desktop = matchMedia('(min-width: 1100px)').matches;

  if (!portal) {
    shipment.click();
    return;
  }
  const arrive = () => {
    shipment.click();
    location.hash = portal.id;
    portal.scrollIntoView();
  };
  if (event.detail === 0) {
    event.preventDefault();
    arrive();
    shipment.focus({ preventScroll: true });
    return;
  }

  if (!document.startViewTransition || !desktop || !allowsMotion || !source || !target || !part) {
    shipment.click();
    if (allowsMotion) {
      event.preventDefault();
      const destination = `#${portal.id}`;
      if (location.hash !== destination) history.pushState(history.state, '', destination);
      portal.scrollIntoView({ behavior: 'smooth' });
    }
    return;
  }
  event.preventDefault();
  const entry = location.href;
  const docking = source.closest('.member-unit')?.getAnimations().find(animation =>
    animation instanceof CSSTransition && animation.transitionProperty === 'offset-distance'
  );
  if (docking) {
    try { await docking.finished; } catch { return; }
    if (location.href !== entry) return;
  }
  if (root.hasAttribute('data-booking-handoff')) return;

  // Capture the same drawing in an SVG with a layout box that the browser can transition.
  const picture = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const drawing = document.createElementNS(picture.namespaceURI, 'use');
  const { x, y, width, height } = part.getBBox();
  picture.setAttribute('viewBox', `${-x - width} ${y} ${width} ${height}`);
  picture.setAttribute('aria-hidden', 'true');
  picture.setAttribute('focusable', 'false');
  drawing.setAttribute('href', '#member-container');
  drawing.setAttribute('transform', 'scale(-1 1)');
  picture.append(drawing);
  Object.assign(picture.style, {
    position: 'fixed', pointerEvents: 'none', zIndex: '21', viewTransitionName: 'member-booking', transformOrigin: 'top left',
  });
  const place = (box: DOMRect, sample = 1) => Object.assign(picture.style, {
    left: `${box.left}px`, top: `${box.top}px`, width: `${box.width * sample}px`, height: `${box.height * sample}px`,
    transform: `scale(${1 / sample})`,
  });
  // Capture enough detail for the larger view, even when the browser keeps the outgoing snapshot.
  place(source.getBoundingClientRect(), 3);
  picture.style.opacity = getComputedStyle(source.closest('.member-unit') ?? source).opacity;
  root.dataset.bookingHandoff = '';
  source.style.visibility = 'hidden';
  document.body.append(picture);

  const transition = document.startViewTransition(() => {
    target.style.visibility = 'hidden';
    arrive();
    place(target.getBoundingClientRect());
    picture.style.opacity = '1';
  });
  const finish = () => {
    picture.remove();
    source.style.removeProperty('visibility');
    target.style.removeProperty('visibility');
    delete root.dataset.bookingHandoff;
  };
  void transition.ready.catch(() => {});
  void transition.finished.then(finish, finish);
}

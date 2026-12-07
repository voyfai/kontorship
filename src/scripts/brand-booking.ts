// Both the drawing and its receipt read the same progress. The customer copy
// lives outside this driver, so it remains at its original desk at every frame.
import { gsap } from 'gsap';

function mountBooking(proof: HTMLElement) {
  const path = proof.querySelector<SVGPathElement>('[data-route]')!;
  const unit = proof.querySelector<SVGGElement>('[data-traveller]')!;
  const trace = proof.querySelector<SVGPathElement>('[data-trace]')!;
  const action = proof.querySelector<HTMLButtonElement>('[data-proof-toggle]')!;
  const status = proof.querySelector<HTMLElement>('[data-proof-status]')!;
  const receipt = proof.querySelector<HTMLElement>('[data-receipt-label]')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const length = path.getTotalLength();
  const clock = { progress: 0 };
  let pooled = false;
  let tween: gsap.core.Tween | undefined;

  function paint() {
    const point = path.getPointAtLength(length * clock.progress);
    unit.setAttribute('transform', `translate(${point.x} ${point.y})`);
    trace.style.strokeDashoffset = String(1 - clock.progress);
    trace.style.opacity = String(1 - clock.progress);
  }

  function showState(atDesk: boolean) {
    receipt.textContent = (atDesk ? proof.dataset.before : proof.dataset.after)!;
    proof.querySelector<HTMLElement>('[data-slot-start]')!.hidden = !atDesk;
    proof.querySelector<HTMLElement>('[data-slot-end]')!.hidden = atDesk;
    proof.classList.toggle('has-receipt', !atDesk);
  }

  function land() {
    clock.progress = pooled ? 1 : 0;
    paint();
    showState(!pooled);
    status.textContent = (pooled ? proof.dataset.announcement : proof.dataset.resetAnnouncement) ?? '';
  }

  action.addEventListener('click', () => {
    tween?.kill();
    pooled = !pooled;
    action.classList.toggle('can-reset', pooled);
    proof.querySelector<HTMLElement>('[data-label-start]')!.hidden = pooled;
    proof.querySelector<HTMLElement>('[data-label-end]')!.hidden = !pooled;
    if (!pooled) showState(true);
    if (reduced.matches) return land();
    receipt.textContent = (pooled ? proof.dataset.pooling : proof.dataset.returning)!;
    status.textContent = receipt.textContent;
    const to = pooled ? 1 : 0;
    tween = gsap.to(clock, {
      progress: to, duration: 1.12 * Math.abs(to - clock.progress),
      ease: 'power2.inOut', onUpdate: paint, onComplete: land,
    });
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches && tween?.isActive()) { tween.kill(); land(); }
  });
  proof.querySelector<HTMLElement>('[data-proof-controls]')!.hidden = false;
}

document.querySelectorAll<HTMLElement>('[data-booking-proof]').forEach(mountBooking);

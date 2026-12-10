// A sideways card row (brand-case.css "Card rows", .card-row--scroll) is a keyboard stop only while
// it scrolls. The HTML carries tabindex="0", so without JavaScript a phone reader can still reach
// card 2 with the arrow keys (Safari does not focus a scroller by itself; axe
// scrollable-region-focusable). Where both cards fit (Logo above 760 px) the stop would lead
// nowhere, so it is taken away, and given back if the window narrows. Native scrolling and keys only:
// no card row drags with the mouse (Proof B rulings, 9 Dec 2026).
const rows = document.querySelectorAll<HTMLElement>('.card-row--scroll');

if (rows.length && 'ResizeObserver' in window) {
  const fit = (row: HTMLElement) => {
    if (row.scrollWidth > row.clientWidth + 1) row.tabIndex = 0;
    // A row that holds focus keeps its stop until focus leaves, so focus is never dropped mid-read.
    else if (document.activeElement !== row) row.removeAttribute('tabindex');
  };
  const observer = new ResizeObserver(entries => {
    for (const { target } of entries) {
      const row = target.closest<HTMLElement>('.card-row--scroll');
      if (row) fit(row);
    }
  });
  // The track as well as the row: fonts arriving or a picture's size can widen the cards without the
  // row's own box changing.
  for (const row of rows) {
    observer.observe(row);
    if (row.firstElementChild) observer.observe(row.firstElementChild);
  }
}

// Wide screenshots are shown at a readable size on phones and scroll sideways.
// This sets the start position and hides the "Swipe" chip after the first swipe.

const phone = window.matchMedia('(max-width: 720px)');
const scrollers = Array.from(document.querySelectorAll<HTMLElement>('[data-kc-pan]'));

const place = () => {
	if (!phone.matches) return;
	for (const el of scrollers) {
		if (el.dataset.kcPanPlaced) continue;
		el.dataset.kcPanPlaced = '1';
		const max = el.scrollWidth - el.clientWidth;
		const where = el.dataset.kcPan;
		const start = where === 'end' ? max : where === 'center' ? max / 2 : 0;
		el.scrollLeft = start;
		el.addEventListener(
			'scroll',
			function onScroll() {
				if (Math.abs(el.scrollLeft - start) < 16) return;
				el.removeEventListener('scroll', onScroll);
				el.closest('[data-kc-pan-host]')?.setAttribute('data-kc-panned', '');
			},
			{ passive: true },
		);
	}
};

place();
phone.addEventListener('change', place);

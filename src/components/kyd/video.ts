// Screen recordings play while they are on screen and pause when they leave.
// The button lets the reader stop or start a recording. With reduced motion
// turned on, a recording only plays after the reader presses Play.

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

for (const host of document.querySelectorAll<HTMLElement>('[data-kc-video-host]')) {
	const video = host.querySelector<HTMLVideoElement>('[data-kc-video]');
	const button = host.querySelector<HTMLButtonElement>('[data-kc-video-toggle]');
	const text = host.querySelector<HTMLElement>('[data-kc-video-text]');
	const bar = host.querySelector<HTMLElement>('[data-kc-video-bar]');
	if (!video || !button) continue;

	let stoppedByReader = reduce.matches;
	let onScreen = false;
	let frame = 0;

	const play = () => {
		video.play().catch(() => {});
	};

	const draw = () => {
		if (bar && video.duration) bar.style.transform = `scaleX(${video.currentTime / video.duration})`;
		if (!video.paused) frame = requestAnimationFrame(draw);
	};

	const sync = () => {
		const playing = !video.paused;
		host.toggleAttribute('data-kc-playing', playing);
		button.setAttribute('aria-label', playing ? 'Pause recording' : 'Play recording');
		if (text) text.textContent = playing ? 'Pause' : 'Play';
		cancelAnimationFrame(frame);
		if (playing) frame = requestAnimationFrame(draw);
	};

	video.addEventListener('play', sync);
	video.addEventListener('pause', sync);

	button.addEventListener('click', () => {
		if (video.paused) {
			stoppedByReader = false;
			play();
		} else {
			stoppedByReader = true;
			video.pause();
		}
	});

	new IntersectionObserver(
		([entry]) => {
			onScreen = entry.isIntersecting;
			if (onScreen && !stoppedByReader) play();
			else video.pause();
		},
		{ threshold: 0.4 },
	).observe(host);
}

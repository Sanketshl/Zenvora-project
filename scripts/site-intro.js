const intro = document.querySelector('.js-site-intro');

if (intro) {
  const introShownKey = 'zenvora-intro-shown';
  const hasShownIntro = window.sessionStorage.getItem(introShownKey) === 'true';

  if (hasShownIntro) {
    intro.remove();
  } else {
    window.sessionStorage.setItem(introShownKey, 'true');

    const video = intro.querySelector('video');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    video.disablePictureInPicture = true;
    video.controls = false;

    if (prefersReducedMotion) {
      intro.remove();
    } else {
      let dismissed = false;
      const dismissIntro = () => {
        if (dismissed) {
          return;
        }

        dismissed = true;
        intro.classList.add('is-hidden');
        window.setTimeout(() => intro.remove(), 400);
      };

      video.addEventListener('playing', () => {
        intro.classList.add('is-playing');
      }, {once: true});
      video.addEventListener('ended', dismissIntro, {once: true});
      video.addEventListener('error', dismissIntro, {once: true});
      video.play().catch(dismissIntro);
    }
  }
}

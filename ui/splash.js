(() => {
  let animation = null;
  let animationReady = false;
  let handingOff = false;
  let animationFailed = false;

  const el = (id) => document.getElementById(id);

  function status(message) {
    const node = el('status');
    if (node) node.textContent = message;
  }

  function unlockStart(message) {
    animationReady = true;

    const button = el('open-gmail');
    if (button) {
      button.disabled = false;
      button.textContent = 'Start Gmail';
    }

    const bar = el('progress');
    if (bar) bar.style.width = '100%';

    status(message);
  }

  function openGmail() {
    if (!animationReady || handingOff) return;

    handingOff = true;

    const button = el('open-gmail');
    if (button) {
      button.disabled = true;
      button.textContent = 'Starting...';
    }

    status('Starting your Gmail workspace...');
    document.body.classList.add('is-exiting');

    const reducedMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.setTimeout(() => {
      window.location.href = 'gmaildock://open';
    }, reducedMotion ? 180 : 760);
  }

  function start() {
    const button = el('open-gmail');
    const container = el('animation');

    if (!button) {
      status('Start button unavailable.');
      return;
    }

    button.disabled = true;
    button.textContent = 'Preparing introduction...';
    button.addEventListener('click', openGmail);

    if (!container) {
      unlockStart('Animation area unavailable. Press Start to continue.');
      return;
    }

    if (!window.lottie) {
      unlockStart('Animation player unavailable. Press Start to continue.');
      return;
    }

    status('Loading the GmailDock introduction...');

    fetch(new URL('assets/GmailDock-Intro.json', document.baseURI), {
      cache: 'no-store'
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Animation file returned HTTP ${response.status}`);
        }
        return response.json();
      })
      .then((animationData) => {
        animation = window.lottie.loadAnimation({
          container,
          renderer: 'svg',
          loop: false,
          autoplay: true,
          animationData,
          rendererSettings: {
            preserveAspectRatio: 'xMidYMid meet',
            progressiveLoad: false
          }
        });

        animation.addEventListener('enterFrame', (event) => {
          if (!animation || !animation.totalFrames) return;

          const percent = Math.max(
            0,
            Math.min(100, event.currentTime / animation.totalFrames * 100)
          );

          const bar = el('progress');
          if (bar) bar.style.width = percent + '%';
        });

        animation.addEventListener('complete', () => {
          if (handingOff || animationReady) return;

          unlockStart('Introduction complete. Press Start when you are ready.');
        });

        animation.addEventListener('data_failed', () => {
          if (handingOff || animationReady) return;
          animationFailed = true;
          unlockStart('Animation data failed to load. Press Start to continue.');
        });

        animation.addEventListener('error', (error) => {
          if (handingOff || animationReady) return;
          animationFailed = true;
          console.error('GmailDock animation error:', error);
          unlockStart('Animation error. Press Start to continue.');
        });
      })
      .catch((error) => {
        animationFailed = true;
        console.error('GmailDock introduction failed:', error);
        unlockStart(`Animation could not load. Press Start to continue.`);
      });

    window.setTimeout(() => {
      if (!animationReady && !animationFailed && !handingOff) {
        status('The introduction is still loading...');
      }
    }, 12000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
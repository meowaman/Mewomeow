/* ============================================================
   SORRY WEBSITE — script.js
   Premium interactive experience for Aradhya 🌸
   ============================================================ */

'use strict';

/* ============================================================
   UTILITY: PAGE TRANSITION
   ============================================================ */
function showPage(incomingId, outgoingId, delay = 0) {
  return new Promise(resolve => {
    setTimeout(() => {
      const outgoing = document.getElementById(outgoingId);
      const incoming = document.getElementById(incomingId);

      if (outgoing) {
        outgoing.classList.remove('active');
        outgoing.classList.add('fade-out');
        setTimeout(() => {
          outgoing.classList.remove('fade-out');
        }, 500);
      }

      if (incoming) {
        // Small stagger so fade-out is perceivable
        setTimeout(() => {
          incoming.classList.add('active');
          resolve(incoming);
        }, 350);
      } else {
        resolve(null);
      }
    }, delay);
  });
}

/* wait helper */
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ============================================================
   PAGE 1 · LOADING SCREEN
   ============================================================ */
async function runLoadingPage() {
  const barFill      = document.getElementById('loading-bar-fill');
  const barWrap      = document.getElementById('loading-bar-wrap');
  const loadingLabel = document.getElementById('loading-label');
  const terminalDiv  = document.getElementById('terminal-lines');

  // Animate loading bar 0→100 over ~1.8s
  await animateBar(barFill, 1800);

  // Fade out bar
  barWrap.style.transition = 'opacity 0.4s ease';
  barWrap.style.opacity = '0';
  loadingLabel.style.transition = 'opacity 0.4s ease';
  loadingLabel.style.opacity = '0';

  await wait(500);

  // Terminal lines config
  const lines = [
    { text: 'Checking User...',         cls: '' },
    { text: 'Searching Database...',    cls: '' },
    { text: 'User Found',               cls: '' },
    { text: 'Aradhya ✅',              cls: 'highlight' },
    { text: 'Authentication Required',  cls: '' },
  ];

  for (const { text, cls } of lines) {
    await typeTerminalLine(terminalDiv, text, cls);
    await wait(420);
  }

  await wait(700);

  // Transition to auth page
  await showPage('page-auth', 'page-loading');
  document.getElementById('password-input').focus();
}

function animateBar(fill, duration) {
  return new Promise(resolve => {
    const start = performance.now();
    function step(now) {
      const elapsed = now - start;
      const pct = Math.min((elapsed / duration) * 100, 100);
      fill.style.width = pct + '%';
      if (pct < 100) {
        requestAnimationFrame(step);
      } else {
        resolve();
      }
    }
    requestAnimationFrame(step);
  });
}

function typeTerminalLine(container, text, extraClass) {
  return new Promise(resolve => {
    const el = document.createElement('p');
    el.className = 'terminal-line' + (extraClass ? ' ' + extraClass : '');
    container.appendChild(el);

    // trigger reflow
    void el.offsetHeight;
    el.classList.add('visible');

    // type characters
    let i = 0;
    const typeSpeed = 38; // ms per char
    function typeChar() {
      if (i < text.length) {
        el.textContent += text[i];
        i++;
        setTimeout(typeChar, typeSpeed);
      } else {
        resolve();
      }
    }
    setTimeout(typeChar, 80); // small start delay after visible
  });
}

/* ============================================================
   PAGE 2 · AUTHENTICATION
   ============================================================ */
function initAuthPage() {
  const input     = document.getElementById('password-input');
  const submitBtn = document.getElementById('auth-submit');
  const errorDiv  = document.getElementById('auth-error');

  submitBtn.addEventListener('click', checkPassword);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') checkPassword();
    // Prevent non-numeric keys (allow backspace, tab, enter)
    if (e.key === '-' || e.key === '.' || e.key === 'e') e.preventDefault();
  });

  // Restrict input to max 2 chars visually
  input.addEventListener('input', () => {
    if (input.value.length > 2) {
      input.value = input.value.slice(0, 2);
    }
  });

  async function checkPassword() {
    const val = input.value.trim();

    if (val === '4') {
      // Correct
      const container = document.querySelector('.auth-container');
      container.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      container.style.opacity = '0';
      container.style.transform = 'scale(0.94)';
      await wait(550);
      await showPage('page-verify', 'page-auth');
      runVerifyPage();
    } else {
      // Wrong
      input.classList.remove('shake');
      input.classList.remove('error-border');
      // Force reflow
      void input.offsetHeight;
      input.classList.add('shake');
      input.classList.add('error-border');

      errorDiv.classList.remove('hidden');

      await wait(3000);

      // Fade error
      errorDiv.style.transition = 'opacity 0.4s ease';
      errorDiv.style.opacity = '0';
      input.classList.remove('error-border');

      await wait(420);
      errorDiv.style.opacity = '';
      errorDiv.classList.add('hidden');
      input.value = '';
      input.classList.remove('shake');
      input.focus();
    }
  }
}

/* ============================================================
   PAGE 3 · VERIFICATION
   ============================================================ */
async function runVerifyPage() {
  const verifyDiv = document.getElementById('verify-lines');
  const banner    = document.getElementById('access-granted-banner');

  const steps = [
    { text: 'Password Verified ✅', cls: 'success', strike: false },
    { text: 'Requesting Access...', cls: '',         strike: true  },
  ];

  for (const { text, cls, strike } of steps) {
    await addVerifyLine(verifyDiv, text, cls, strike);
    await wait(strike ? 900 : 600);
  }

  // Show "Access Granted ✅"
  const grantedSmall = document.createElement('p');
  grantedSmall.className = 'verify-line success';
  grantedSmall.textContent = 'Access Granted ✅';
  verifyDiv.appendChild(grantedSmall);
  void grantedSmall.offsetHeight;
  grantedSmall.classList.add('visible');

  await wait(500);

  // Show big ACCESS GRANTED banner
  banner.classList.remove('hidden');
  const bigText = banner.querySelector('.access-granted-text');

  // Fade in banner
  banner.style.opacity = '0';
  banner.style.transition = 'opacity 0.4s ease';
  void banner.offsetHeight;
  banner.style.opacity = '1';

  await wait(300);

  // Blink exactly twice
  bigText.classList.add('blink');
  await wait(1100);

  await wait(500);

  // Transition to scorpio page
  await showPage('page-scorpio', 'page-verify');
  runScorpioPage();
}

function addVerifyLine(container, text, extraClass, strike) {
  return new Promise(resolve => {
    const el = document.createElement('p');
    el.className = 'verify-line' + (extraClass ? ' ' + extraClass : '');
    container.appendChild(el);

    void el.offsetHeight;
    el.classList.add('visible');

    if (strike) {
      el.innerHTML = `<span class="strikethrough-wrap">${text}<span class="strikethrough-line"></span></span>`;
      setTimeout(() => {
        const line = el.querySelector('.strikethrough-line');
        if (line) line.classList.add('full');
        setTimeout(resolve, 600);
      }, 300);
    } else {
      el.textContent = text;
      setTimeout(resolve, 100);
    }
  });
}

/* ============================================================
   PAGE 4 · SCORPIO TRANSITION
   ============================================================ */
function runScorpioPage() {
  const car = document.getElementById('scorpio-car');
  const img = document.getElementById('scorpio-img');

  // Starting position: just off left edge
  const startX = -520;
  const centerX = window.innerWidth / 2 - img.offsetWidth / 2;
  const endX = window.innerWidth + 520;

  let currentX = startX;
  let currentScale = 1;
  let wheelAngle = 0;
  let animFrameId = null;

  // Phase 1: Drive to center with growing scale
  let phase1Duration = 1450; // Reduced from 1600ms
  let phase1Start = null;

  car.style.transform = `translateX(${startX}px) scale(1)`;
  car.style.filter = '';

  function phase1(ts) {
    if (!phase1Start) phase1Start = ts;
    const elapsed = ts - phase1Start;
    const t = Math.min(elapsed / phase1Duration, 1);

    // ease-out-cubic for deceleration
    const eased = 1 - Math.pow(1 - t, 3);

    currentX = startX + (centerX - startX) * eased;
    currentScale = 1 + 0.17 * eased;
    wheelAngle += 4.5;

    applyCar(car, currentX, currentScale, wheelAngle);

    if (t < 1) {
      animFrameId = requestAnimationFrame(phase1);
    } else {
      // Phase 2: suspension settle
      runSuspension(car, currentX, currentScale).then(() => {
        // Phase 3: shorter pause before driving away
        setTimeout(() => phase3(), 650);
      });
    }
  }

  requestAnimationFrame(phase1);

  async function runSuspension(carEl, x, scale) {
    return new Promise(resolve => {
      const settleFrames = [0, 3, -2, 1, 0];
      const frameDuration = 70; // Reduced from 90ms
      let fi = 0;

      function nextFrame() {
        if (fi >= settleFrames.length) {
          carEl.style.transform = `translateX(${x}px) scale(${scale}) translateY(0px)`;
          resolve();
          return;
        }

        carEl.style.transform =
          `translateX(${x}px) scale(${scale}) translateY(${settleFrames[fi]}px)`;

        carEl.style.transition = `transform ${frameDuration}ms ease`;

        fi++;

        setTimeout(nextFrame, frameDuration);
      }

      nextFrame();
    });
  }

  function phase3() {
    let phase3Start = null;
    const phase3Duration = 800;
    const startScale = currentScale;
    const startX3 = currentX;

    function step3(ts) {
      if (!phase3Start) phase3Start = ts;

      const elapsed = ts - phase3Start;
      const t = Math.min(elapsed / phase3Duration, 1);

      // ease-in for acceleration
      const eased = t * t;

      currentX = startX3 + (endX - startX3) * eased;
      wheelAngle += 7 + eased * 12;

      // Motion blur via CSS filter
      const blurAmount = eased * 5;
      car.style.filter = `blur(${blurAmount.toFixed(1)}px)`;

      applyCar(car, currentX, startScale, wheelAngle);

      if (t < 1) {
        requestAnimationFrame(step3);
      } else {
        setTimeout(async () => {
          await showPage('page-question', 'page-scorpio');
        }, 80);
      }
    }

    requestAnimationFrame(step3);
  }
}

function applyCar(car, x, scale, wheelAngle) {
  // Subtle vertical oscillation simulates road vibration
  const vibration = Math.sin(wheelAngle * 0.12) * 1.2;

  car.style.transform =
    `translateX(${x}px) scale(${scale}) translateY(${vibration}px)`;
}

/* ============================================================
   PAGE 5 · QUESTION
   ============================================================ */
function initQuestionPage() {
  document.getElementById('btn-choice-1').addEventListener('click', async () => {
    await showPage('page-6a', 'page-question');
  });

  document.getElementById('btn-choice-2').addEventListener('click', async () => {
    await showPage('page-6b', 'page-question');
  });
}

/* ============================================================
   PAGE 6A / 6B · RESPONSES
   ============================================================ */
function initResponsePages() {
  document.getElementById('btn-anyways-1').addEventListener('click', async () => {
    await showPage('page-final', 'page-6a');
    initFinalPage();
  });

  document.getElementById('btn-anyways-2').addEventListener('click', async () => {
    await showPage('page-final', 'page-6b');
    initFinalPage();
  });
}

/* ============================================================
   FINAL PAGE · ENVELOPE + LETTER
   ============================================================ */
function initFinalPage() {
  const envelope    = document.getElementById('envelope');
  const envelopeFlap = document.getElementById('envelope-flap');
  const envelopeSeal = document.getElementById('envelope-seal');
  const letterCard   = document.getElementById('letter-card');
  const sorryCard    = document.getElementById('sorry-card-img');
  const hint         = document.getElementById('envelope-hint');
  let opened = false;

  envelope.addEventListener('click', openEnvelope);
  envelope.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') openEnvelope();
  });

  envelope.setAttribute('tabindex', '0');
  envelope.setAttribute('role', 'button');
  envelope.setAttribute('aria-label', 'Open envelope');

  async function openEnvelope() {
    if (opened) return;
    opened = true;

    // Hide hint
    hint.classList.add('hidden');

    // Stop float animation
    envelope.classList.add('opened');

    // Fade out seal
    envelopeSeal.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    envelopeSeal.style.opacity = '0';
    envelopeSeal.style.transform = 'scale(0.7)';

    await wait(250);

    // Open flap
    envelopeFlap.classList.add('open');

    await wait(650);

    // Reveal letter
  letterCard.classList.remove('floating');
letterCard.classList.add('revealed');

// FORCE CENTER POSITION
letterCard.style.position = 'fixed';
letterCard.style.top = '58%';
letterCard.style.left = '50%';
letterCard.style.transform = 'translate(-50%, -50%)';
letterCard.style.zIndex = '1000';

    // After letter appears, add floating and sorry card
    await wait(900);
    letterCard.classList.add('floating');
    sorryCard.classList.add('visible');

    // ❌ Tilt effect removed completely
    // No mousemove listeners, no transform overrides
  }
}/* ============================================================
   BOOT — Start everything
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Initialise listeners for pages that exist from the start
  initAuthPage();
  initQuestionPage();
  initResponsePages();

  // Show loading page immediately
  document.getElementById('page-loading').classList.add('active');

  // Preload images
  ['scorpio.png', 'sorry_card.png', 'handwritten_letter.png'].forEach(src => {
    const img = new Image();
    img.src = src;
  });

  // Kick off loading animation
  runLoadingPage();
});

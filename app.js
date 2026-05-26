/**
 * card/app.js - Multi-Page Greeting Card Controller
 * Specifically tailored for NIKI (From DIPEN). Manages page state transitions,
 * wax seal opening, balloon popping, present unwrapping, and microphone candle blowing.
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- UI Selectors ---
  const envelopeContainer = document.getElementById('envelope-container');
  const cardElement = document.getElementById('card-element');
  const waxSeal = document.getElementById('wax-seal');
  const balloonPlayground = document.getElementById('balloon-playground');

  // Navigation elements
  const btnNextTo2 = document.getElementById('btn-next-to-2');
  const btnBackTo1 = document.getElementById('btn-back-to-1');
  const btnNextTo3 = document.getElementById('btn-next-to-3');
  const btnBackTo2 = document.getElementById('btn-back-to-2');

  // Interactive widgets
  const giftBox = document.getElementById('gift-box-wrapper');

  // --- State Variables ---
  let currentPage = 1;
  let isCardOpened = false;
  let isGiftOpened = false;
  let activeBalloons = [];
  let micStream = null;
  let micAnalyser = null;
  let micInterval = null;

  // Initialize canvas background particles (Pastel hearts & bubbles)
  const particles = new ParticleSystem('particle-canvas');
  particles.start();

  // --- 1. ENVELOPE OPENING ---
  waxSeal.addEventListener('pointerdown', (e) => {
    e.preventDefault(); // Prevents double-firing on some mobile browsers
    if (isCardOpened) return;
    isCardOpened = true;

    // Play tear paper sfx
    sound.playTearSFX();

    // Visual opening transition
    envelopeContainer.classList.add('opened');

    setTimeout(() => {
      // Sparkling success arpeggio
      sound.playSuccessSFX();

      // Spray hearts and gold dust at seal coordinates
      const rect = waxSeal.getBoundingClientRect();
      particles.triggerBurst(rect.left + rect.width / 2, rect.top, 55);

      setTimeout(() => {
        envelopeContainer.classList.add('floating-active');

        // Spawn floating popping balloons on Page 1
        spawnBalloons(8);

        // Start the Happy Birthday music!
        if (!sound.isPlaying) {
          sound.start();
        }
      }, 1200);
    }, 1100);
  });

  // --- 2. MULTI-PAGE NAVIGATION ROUTER ---
  btnNextTo2.addEventListener('click', () => navigateToPage(2));
  btnBackTo1.addEventListener('click', () => navigateToPage(1));
  btnNextTo3.addEventListener('click', () => navigateToPage(3));
  btnBackTo2.addEventListener('click', () => navigateToPage(2));

  function navigateToPage(targetPageNum) {
    if (targetPageNum === currentPage) return;

    // Play a tiny chime sound on transition
    sound.playTearSFX();

    // Hide current active page
    const prevPage = document.querySelector(`.card-page[data-page="${currentPage}"]`);
    if (prevPage) prevPage.classList.remove('active');

    // Show target page
    const nextPage = document.querySelector(`.card-page[data-page="${targetPageNum}"]`);
    if (nextPage) nextPage.classList.add('active');

    currentPage = targetPageNum;

    // --- Page-Specific Trigger Actions ---

    // Scene 1: Popping balloons spawner
    if (currentPage === 1) {
      clearBalloons();
      if (isCardOpened) {
        spawnBalloons(8);
      }
    }

    // Scene 2: Interactive Gift Box
    else if (currentPage === 2) {
      clearBalloons();
      stopMicrophone(); // Ensure mic is quiet on page 2
    }

    // Scene 3: Candle-Blowing Birthday Cake
    else if (currentPage === 3) {
      clearBalloons();
      setupCakeLogic();
    }
  }

  // --- 3. PAGE 1: POPPING HELIUM BALLOONS ---
  function spawnBalloons(count) {
    if (!balloonPlayground) return;

    const colors = [
      '#ff85a2', // soft strawberry pink
      '#ffb3c6', // baby blush pink
      '#ffc8dd', // bubblegum pink
      '#ff8fa3', // vibrant rose pink
      '#e0aaff', // lilac lavender
      '#c8b6ff'  // pastel violet
    ];

    for (let i = 0; i < count; i++) {
      const balloon = document.createElement('div');
      balloon.className = 'balloon';

      const size = Math.random() * 18 + 52; // Diameter
      balloon.style.width = `${size}px`;
      balloon.style.height = `${size * 1.2}px`;

      balloon.style.left = `${Math.random() * 80 + 10}%`;
      balloon.style.animationDelay = `${Math.random() * 5}s`;
      balloon.style.animationDuration = `${Math.random() * 4 + 7}s`;

      const color = colors[Math.floor(Math.random() * colors.length)];
      balloon.style.backgroundColor = color;
      balloon.style.color = color;

      const knot = document.createElement('div');
      knot.className = 'balloon-knot';
      balloon.appendChild(knot);

      balloon.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        e.preventDefault(); // Prevents double-firing on some mobile browsers
        sound.playPopSFX();

        // Canvas splash of colorful flower emojis at pop coordinates
        particles.triggerBurst(e.clientX, e.clientY, 20, 'flower');
        balloon.remove();

        // Remove from tracked array
        activeBalloons = activeBalloons.filter(b => b !== balloon);

        // Replenish floating balloons on page 1
        setTimeout(() => {
          if (currentPage === 1 && isCardOpened) {
            spawnBalloons(1);
          }
        }, 1800);
      });

      balloonPlayground.appendChild(balloon);
      activeBalloons.push(balloon);
    }
  }

  function clearBalloons() {
    activeBalloons.forEach(b => b.remove());
    activeBalloons = [];
    balloonPlayground.innerHTML = '';
  }

  // --- 4. PAGE 2: INTERACTIVE 3D GIFT BOX ---
  let giftClickCount = 0;
  if (giftBox) {
    giftBox.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (isGiftOpened) return;

      const boxRect = giftBox.getBoundingClientRect();
      const clickX = boxRect.left + boxRect.width / 2;
      const clickY = boxRect.top;

      giftClickCount++;

      if (giftClickCount === 1) {
        // Stage 1: Ribbons slide open & fade away
        giftBox.classList.add('ribbons-open');
        sound.playUnwrapSFX();

        // Small sparkly spray
        particles.triggerBurst(clickX, clickY, 15, 'sparkle');

        const hint = document.querySelector('.gift-hint');
        if (hint) {
          hint.innerHTML = "🎀 Ribbons unwrapped!<br>Click box again to lift the lid!";
        }
      } else if (giftClickCount === 2) {
        // Stage 2: Lid pops off and flies away
        giftBox.classList.add('lid-open');
        sound.playUnwrapSFX();

        // Medium sparkly spray
        particles.triggerBurst(clickX, clickY, 28, 'sparkle');

        const hint = document.querySelector('.gift-hint');
        if (hint) {
          hint.innerHTML = "📦 Lid opened!<br>Click once more to reveal gift!";
        }
      } else if (giftClickCount === 3) {
        // Stage 3: Bouquet rises and floats majestically
        giftBox.classList.add('unwrapped');
        isGiftOpened = true; // lock further clicks

        // Starry congratulatory chord
        sound.playSuccessSFX();

        // Massive canvas flower burst
        particles.triggerBurst(clickX, clickY - 40, 40, 'flower');

        const insidePresent = giftBox.querySelector('.gift-present-inside');
        if (insidePresent) {
          insidePresent.textContent = '💐'; // Bouquet
        }

        const hint = document.querySelector('.gift-hint');
        if (hint) {
          hint.innerHTML = "💐 A beautiful bouquet for NIKI!<br><span style='color:var(--text-main); font-size:13px; font-weight:900;'>Click Next for the Cake!</span>";
        }
      }
    });
  }

  // --- 5. PAGE 3: BIRTHDAY CAKE & MIC CAN-BLOWING ---
  function setupCakeLogic() {
    const candles = document.querySelectorAll('.candle');
    candles.forEach(candle => {
      // Reset extinguished class if they navigated away and returned
      candle.classList.remove('extinguished');

      candle.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        extinguishCandle(candle);
      });
    });

    const micBtn = document.getElementById('mic-blow-btn');
    if (micBtn) {
      micBtn.textContent = "Blow Candles (Click or Mic)";
      micBtn.style.background = "rgba(255, 117, 143, 0.15)";
      micBtn.style.color = "var(--accent-pink)";
      micBtn.addEventListener('click', toggleMicDetection);
    }
  }

  function extinguishCandle(candle) {
    if (candle.classList.contains('extinguished')) return;

    candle.classList.add('extinguished');
    sound.playBlowSFX();

    const rect = candle.getBoundingClientRect();
    particles.triggerBurst(rect.left + rect.width / 2, rect.top, 10);

    // Verify if all candles are blown out
    const remaining = document.querySelectorAll('.candle:not(.extinguished)');
    if (remaining.length === 0) {
      celebrateBlowout();
    }
  }

  function celebrateBlowout() {
    stopMicrophone();

    // Play starry congratulatory chord
    sound.playSuccessSFX();

    // Huge screen celebration confetti explosion!
    particles.triggerBurst(window.innerWidth / 2, window.innerHeight * 0.45, 95);

    // Swap button message
    const micBtn = document.getElementById('mic-blow-btn');
    if (micBtn) {
      micBtn.textContent = "✨ Make a Wish! ✨";
      micBtn.style.background = "var(--accent-pink)";
      micBtn.style.color = "#fff";
    }

    // Unveil final personal handwritten greetings
    const cakeTitle = document.getElementById('cake-scene-title');
    if (cakeTitle) cakeTitle.innerHTML = "All Candles Blown Out!";

    const cakeSub = document.getElementById('cake-scene-subtitle');
    if (cakeSub) cakeSub.innerHTML = "May all your wishes come true!";

    const cakeMessage = document.getElementById('cake-message-box');
    if (cakeMessage) {
      cakeMessage.innerHTML = `
        <p class="card-message">
          Feri ekchoti Wishing you the happiest, most beautiful birthday NIKI!🥦🥦 <br>
          May this year bring you endless joy.:p:p
        </p>
        <div class="card-sender" style="margin-top: 18px;">
          From, <span>DIPEN</span>
        </div>
      `;
    }
  }

  function toggleMicDetection() {
    if (micStream) {
      stopMicrophone();
      const btn = document.getElementById('mic-blow-btn');
      if (btn) btn.textContent = "Blow Candles (Click or Mic)";
      return;
    }

    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(stream => {
        micStream = stream;
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        const audioCtx = new AudioContextClass();
        const source = audioCtx.createMediaStreamSource(stream);
        micAnalyser = audioCtx.createAnalyser();
        micAnalyser.fftSize = 256;
        source.connect(micAnalyser);

        const dataArray = new Uint8Array(micAnalyser.frequencyBinCount);
        const btn = document.getElementById('mic-blow-btn');
        if (btn) btn.textContent = "🎙️ Listening... Blow now!";

        micInterval = setInterval(() => {
          micAnalyser.getByteFrequencyData(dataArray);

          let total = 0;
          for (let i = 18; i < dataArray.length; i++) {
            total += dataArray[i];
          }
          const averageVolume = total / (dataArray.length - 18);

          // Sound trigger threshold
          if (averageVolume > 48) {
            const burningCandles = document.querySelectorAll('.candle:not(.extinguished)');
            if (burningCandles.length > 0) {
              extinguishCandle(burningCandles[0]);
            }
          }
        }, 110);
      })
      .catch(err => {
        console.warn('Microphone access declined:', err);
        alert('Could not open microphone. You can tap the candles directly to blow them out!');
      });
  }

  function stopMicrophone() {
    if (micInterval) clearInterval(micInterval);
    if (micStream) {
      micStream.getTracks().forEach(track => track.stop());
      micStream = null;
    }
  }
});

/* ==========================================================================
   INTERACTIONS — Magnetic Cursor, 3D Tilt, Web Audio FX & Form Engine
   ========================================================================== */

class PortfolioInteractions {
  constructor() {
    this.audioCtx = null;
    this.soundEnabled = false;
    this.cursorDot = document.getElementById('cursor-dot');
    this.cursorFollower = document.getElementById('cursor-follower');

    this.initCursor();
    this.initCardTilt();
    this.initAudioFX();
    this.initEmailCopy();
    this.initContactForm();
  }

  // ==========================================
  // CUSTOM CURSOR & MAGNETIC SNAPPING
  // ==========================================
  initCursor() {
    if (!this.cursorDot || !this.cursorFollower) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let followerX = mouseX;
    let followerY = mouseY;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      this.cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
    });

    const animateFollower = () => {
      followerX += (mouseX - followerX) * 0.15;
      followerY += (mouseY - followerY) * 0.15;
      this.cursorFollower.style.transform = `translate(${followerX}px, ${followerY}px)`;
      requestAnimationFrame(animateFollower);
    };
    animateFollower();

    // Hover Magnification
    const hoverables = document.querySelectorAll('a, button, .skill-card, .project-card, .glass-hud-card, .email-copy-box, .audio-toggle');
    hoverables.forEach((el) => {
      el.addEventListener('mouseenter', () => {
        document.body.classList.add('cursor-hover');
        this.playUiClick(400, 0.03);
      });
      el.addEventListener('mouseleave', () => {
        document.body.classList.remove('cursor-hover');
      });
    });
  }

  // ==========================================
  // 3D PERSPECTIVE CARD TILT
  // ==========================================
  initCardTilt() {
    const tiltCards = document.querySelectorAll('[data-tilt]');
    tiltCards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -8;
        const rotateY = ((x - centerX) / centerX) * 8;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
      });
    });
  }

  // ==========================================
  // SYNTHETIC WEB AUDIO ENGINE
  // ==========================================
  initAudioFX() {
    const audioToggle = document.getElementById('audioToggle');
    const audioIcon = document.getElementById('audioIcon');

    if (!audioToggle) return;

    audioToggle.addEventListener('click', () => {
      if (!this.audioCtx) {
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }

      this.soundEnabled = !this.soundEnabled;
      if (this.soundEnabled) {
        audioToggle.classList.add('active');
        if (audioIcon) {
          audioIcon.setAttribute('data-lucide', 'volume-2');
          lucide.createIcons();
        }
        this.playChime();
      } else {
        audioToggle.classList.remove('active');
        if (audioIcon) {
          audioIcon.setAttribute('data-lucide', 'volume-x');
          lucide.createIcons();
        }
      }
    });
  }

  playUiClick(freq = 520, duration = 0.04) {
    if (!this.soundEnabled || !this.audioCtx) return;
    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.5, this.audioCtx.currentTime + duration);

      gain.gain.setValueAtTime(0.04, this.audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.0001, this.audioCtx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start();
      osc.stop(this.audioCtx.currentTime + duration);
    } catch (e) {}
  }

  playChime() {
    if (!this.soundEnabled || !this.audioCtx) return;
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, idx) => {
      setTimeout(() => this.playUiClick(freq, 0.15), idx * 60);
    });
  }

  // ==========================================
  // EMAIL 1-CLICK COPY
  // ==========================================
  initEmailCopy() {
    const copyBtn = document.getElementById('emailCopyBtn');
    const emailText = document.getElementById('emailText');
    const copyFeedback = document.getElementById('copyFeedback');
    const copyIcon = document.getElementById('copyIcon');

    if (!copyBtn || !emailText) return;

    copyBtn.addEventListener('click', () => {
      const email = emailText.innerText.trim();
      navigator.clipboard.writeText(email).then(() => {
        copyFeedback.innerText = 'COPIED!';
        copyFeedback.style.color = '#10b981';
        if (copyIcon) {
          copyIcon.setAttribute('data-lucide', 'check');
          lucide.createIcons();
        }
        this.playChime();

        setTimeout(() => {
          copyFeedback.innerText = 'COPY';
          copyFeedback.style.color = '';
          if (copyIcon) {
            copyIcon.setAttribute('data-lucide', 'copy');
            lucide.createIcons();
          }
        }, 2500);
      });
    });
  }

  // ==========================================
  // CONTACT FORM ENGINE
  // ==========================================
  initContactForm() {
    const form = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitFormBtn');
    const statusDiv = document.getElementById('formStatus');

    if (!form || !submitBtn) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const originalText = submitBtn.innerHTML;

      submitBtn.innerHTML = `<span>TRANSMITTING...</span> <i data-lucide="loader-2" class="spin"></i>`;
      lucide.createIcons();
      submitBtn.disabled = true;

      setTimeout(() => {
        submitBtn.innerHTML = `<span>SENT SUCCESSFULLY!</span> <i data-lucide="check"></i>`;
        lucide.createIcons();
        this.playChime();

        if (statusDiv) {
          statusDiv.className = 'form-status success';
          statusDiv.innerText = 'Inquiry received. Shabaz will get back to you promptly!';
        }

        form.reset();

        setTimeout(() => {
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
          lucide.createIcons();
          if (statusDiv) statusDiv.innerText = '';
        }, 4000);
      }, 1200);
    });
  }
}

window.PortfolioInteractions = PortfolioInteractions;

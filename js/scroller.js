/* ==========================================================================
   APPLE-STYLE FRAME SCRUBBING ENGINE — 5 Videos Tied 100% to Scroll
   ========================================================================== */

class PortfolioScroller {
  constructor() {
    this.lenis = null;
    
    this.layers = [
      document.getElementById('layerHero'),
      document.getElementById('layerWalk'),
      document.getElementById('layerWatch'),
      document.getElementById('layerPresent'),
      document.getElementById('layerSmile')
    ];

    this.videos = [
      document.getElementById('videoHero'),
      document.getElementById('videoWalk'),
      document.getElementById('videoWatch'),
      document.getElementById('videoPresent'),
      document.getElementById('videoSmile')
    ];

    this.pills = [
      document.getElementById('pill1'),
      document.getElementById('pill2'),
      document.getElementById('pill3'),
      document.getElementById('pill4'),
      document.getElementById('pill5')
    ];

    this.stageNames = [
      'STAGE 01: HERO STANCE (video1.mp4)',
      'STAGE 02: 45° WALKING STRIDE (video2.mp4)',
      'STAGE 03: MACRO CHRONOGRAPH WATCH (video3.mp4)',
      'STAGE 04: VENTURE PRESENTATION (video4.mp4)',
      'STAGE 05: FINALE SMILE (video5.mp4)'
    ];

    this.currentStageNameEl = document.getElementById('currentStageName');
    this.scrollPercentEl = document.getElementById('scrollPercent');

    // Video Scrubbing State
    this.targetTimes = [0, 0, 0, 0, 0];
    this.currentTimes = [0, 0, 0, 0, 0];
    this.activeStageIndex = 0;

    this.initLenis();
    this.initVideos();
    this.initGSAPScrubbing();
    this.startRenderLoop();
  }

  // ==========================================
  // INITIALIZE VIDEOS (FREEZE & PRELOAD)
  // ==========================================
  initVideos() {
    this.videos.forEach((v) => {
      if (v) {
        v.pause();
        v.muted = true;
        v.playsInline = true;
        v.currentTime = 0.01; // Cue first frame immediately
        v.preload = 'auto';
        v.load();
      }
    });

    // Ensure first frame of Video 1 is rendered
    if (this.videos[0]) {
      this.videos[0].currentTime = 0.01;
    }
  }

  // ==========================================
  // LENIS SMOOTH MOMENTUM SCROLL
  // ==========================================
  initLenis() {
    if (typeof Lenis === 'undefined') return;

    this.lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5
    });

    this.lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      this.lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);
  }

  // ==========================================
  // GSAP SCROLL SCRUBBING ENGINE
  // ==========================================
  initGSAPScrubbing() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    gsap.registerPlugin(ScrollTrigger);

    const sections = [
      '#stageSection1',
      '#stageSection2',
      '#stageSection3',
      '#stageSection4',
      '#stageSection5'
    ];

    sections.forEach((selector, idx) => {
      ScrollTrigger.create({
        trigger: selector,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          this.activeStageIndex = idx;
          const video = this.videos[idx];
          
          if (video && video.duration && !isNaN(video.duration)) {
            // Calculate target frame time based on exact scroll position
            this.targetTimes[idx] = self.progress * (video.duration - 0.05);
          }

          // Update HUD active pill
          this.pills.forEach((p, pIdx) => {
            if (p) p.classList.toggle('active', pIdx === idx);
          });

          // Update active layer visibility
          this.layers.forEach((layer, lIdx) => {
            if (layer) layer.classList.toggle('active', lIdx === idx);
          });

          // Update bottom status bar
          if (this.currentStageNameEl && this.stageNames[idx]) {
            this.currentStageNameEl.innerText = this.stageNames[idx];
          }
        }
      });
    });

    // Global scroll percentage tracker
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(100, Math.max(0, Math.round((scrollY / docHeight) * 100))) : 0;

      if (this.scrollPercentEl) {
        this.scrollPercentEl.innerText = `${progress < 10 ? '0' : ''}${progress}%`;
      }
    });
  }

  // ==========================================
  // 60FPS HARDWARE-ACCELERATED RENDER LOOP
  // ==========================================
  startRenderLoop() {
    const update = () => {
      const activeIdx = this.activeStageIndex;
      const video = this.videos[activeIdx];

      if (video && video.duration) {
        const target = this.targetTimes[activeIdx];
        const current = video.currentTime;
        const delta = target - current;

        // Smooth interpolation for butter-smooth scrubbing
        if (Math.abs(delta) > 0.005) {
          video.currentTime = current + delta * 0.25;
        }
      }

      requestAnimationFrame(update);
    };

    requestAnimationFrame(update);
  }
}

window.PortfolioScroller = PortfolioScroller;

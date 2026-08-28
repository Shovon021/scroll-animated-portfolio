/* ==========================================================================
   AMBIENT BACKGROUND CANVAS & EMERALD-GOLD PARTICLE FIELD
   ========================================================================== */

class AmbientCanvas {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    
    this.particles = [];
    this.numParticles = window.innerWidth < 768 ? 35 : 70;
    this.mouse = { x: -1000, y: -1000, vx: 0, vy: 0, lastX: 0, lastY: 0 };
    this.scrollSpeed = 0;
    this.lastScrollY = window.scrollY;

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
    
    window.addEventListener('mousemove', (e) => {
      this.mouse.vx = e.clientX - this.mouse.lastX;
      this.mouse.vy = e.clientY - this.mouse.lastY;
      this.mouse.lastX = e.clientX;
      this.mouse.lastY = e.clientY;
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    window.addEventListener('scroll', () => {
      const currentScroll = window.scrollY;
      this.scrollSpeed = (currentScroll - this.lastScrollY) * 0.1;
      this.lastScrollY = currentScroll;
    });

    this.createParticles();
    this.animate();
  }

  resize() {
    this.width = this.canvas.width = window.innerWidth;
    this.height = this.canvas.height = window.innerHeight;
  }

  createParticles() {
    this.particles = [];
    for (let i = 0; i < this.numParticles; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        radius: Math.random() * 2 + 0.5,
        baseSpeedX: (Math.random() - 0.5) * 0.35,
        baseSpeedY: (Math.random() - 0.5) * 0.35,
        vx: 0,
        vy: 0,
        alpha: Math.random() * 0.45 + 0.15,
        color: Math.random() > 0.6 ? '#10b981' : (Math.random() > 0.8 ? '#f5d77f' : '#d62839')
      });
    }
  }

  animate() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    // Deep pitch-black background
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.width, this.height);

    // Subtle emerald radial glow in center
    const grad = this.ctx.createRadialGradient(
      this.width * 0.5, this.height * 0.45, 80,
      this.width * 0.5, this.height * 0.45, this.width * 0.65
    );
    grad.addColorStop(0, 'rgba(16, 185, 129, 0.06)');
    grad.addColorStop(0.5, 'rgba(6, 10, 14, 0.4)');
    grad.addColorStop(1, '#000000');
    this.ctx.fillStyle = grad;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // Update & draw particles
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];

      // Mouse proximity repulsion
      const dx = this.mouse.x - p.x;
      const dy = this.mouse.y - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 140) {
        const force = (140 - dist) / 140;
        p.vx -= (dx / dist) * force * 1.5;
        p.vy -= (dy / dist) * force * 1.5;
      }

      // Scroll speed influence
      p.y += this.scrollSpeed * 0.35;
      this.scrollSpeed *= 0.95;

      p.x += p.baseSpeedX + p.vx;
      p.y += p.baseSpeedY + p.vy;

      p.vx *= 0.92;
      p.vy *= 0.92;

      if (p.x < 0) p.x = this.width;
      if (p.x > this.width) p.x = 0;
      if (p.y < 0) p.y = this.height;
      if (p.y > this.height) p.y = 0;

      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = p.color;
      this.ctx.globalAlpha = p.alpha;
      this.ctx.shadowBlur = p.radius * 6;
      this.ctx.shadowColor = p.color;
      this.ctx.fill();

      // Connect constellation lines
      for (let j = i + 1; j < this.particles.length; j++) {
        const p2 = this.particles[j];
        const cdx = p.x - p2.x;
        const cdy = p.y - p2.y;
        const cdist = Math.sqrt(cdx * cdx + cdy * cdy);

        if (cdist < 95) {
          this.ctx.beginPath();
          this.ctx.moveTo(p.x, p.y);
          this.ctx.lineTo(p2.x, p2.y);
          this.ctx.strokeStyle = '#10b981';
          this.ctx.globalAlpha = (1 - cdist / 95) * 0.1;
          this.ctx.lineWidth = 0.5;
          this.ctx.stroke();
        }
      }
    }

    this.ctx.globalAlpha = 1;
    this.ctx.shadowBlur = 0;

    requestAnimationFrame(() => this.animate());
  }
}

window.AmbientCanvas = AmbientCanvas;

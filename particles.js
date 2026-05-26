/**
 * card/particles.js - Customized Birthday Card Particle System
 * Tailored exclusively for a premium white-and-pink pastel environment.
 * Spawns romantic pink hearts, shimmering gold dust, and transparent rising bubbles.
 */

class ParticleSystem {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.animationFrameId = null;
    this.active = false;
    this.width = 0;
    this.height = 0;
    
    window.addEventListener('resize', () => this.resize());
    this.resize();
    
    // Initialize ambient background particles
    const ambientCount = 38;
    for (let i = 0; i < ambientCount; i++) {
      this.particles.push(this.createParticle(true));
    }
  }

  resize() {
    if (!this.canvas) return;
    const dpi = window.devicePixelRatio || 1;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    
    this.canvas.width = this.width * dpi;
    this.canvas.height = this.height * dpi;
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    
    this.ctx.scale(dpi, dpi);
  }

  createParticle(isAmbient = false, customX = null, customY = null, forceType = null) {
    const x = customX !== null ? customX : Math.random() * this.width;
    const y = customY !== null ? customY : (isAmbient ? Math.random() * this.height : this.height + 20);
    
    const p = {
      x: x,
      y: y,
      isAmbient: isAmbient,
      size: 0,
      color: '',
      opacity: 0,
      vx: 0,
      vy: 0,
      angle: Math.random() * Math.PI * 2,
      spinSpeed: Math.random() * 0.02 - 0.01,
      type: 'heart', // 'heart', 'bubble', 'sparkle', 'flower'
      life: 1.0,
      decay: 0,
      wobbleSpeed: Math.random() * 0.04 + 0.02,
      wobblePhase: Math.random() * Math.PI
    };

    // Soft pastel color selections
    const heartColors = [
      'rgba(255, 182, 193, 0.85)', // Light pink
      'rgba(255, 192, 203, 0.85)', // Pink
      'rgba(255, 105, 180, 0.75)', // Hot pink muted
      'rgba(250, 218, 221, 0.90)', // Pale dogwood rose
      'rgba(224, 187, 228, 0.80)'  // Pastel lavender
    ];

    const sparkleColors = [
      'rgba(255, 235, 180, 0.9)',  // Golden champagne shimmer
      'rgba(255, 255, 255, 0.95)', // Pearl white sparkle
      'rgba(255, 218, 224, 0.95)'  // Rose gold sparkle
    ];

    const randType = Math.random();
    if (randType < 0.4) {
      // 1. Blushing Hearts
      p.type = 'heart';
      p.size = Math.random() * 11 + 6;
      p.color = heartColors[Math.floor(Math.random() * heartColors.length)];
      p.vx = Math.random() * 0.6 - 0.3;
      p.vy = -(Math.random() * 0.8 + 0.4); // Floating upwards
      p.opacity = Math.random() * 0.6 + 0.3;
    } else if (randType < 0.75) {
      // 2. Soap Bubbles
      p.type = 'bubble';
      p.size = Math.random() * 12 + 6;
      p.color = 'rgba(255, 255, 255, 0.22)';
      p.vx = Math.random() * 0.7 - 0.35;
      p.vy = -(Math.random() * 0.9 + 0.45); // Float upwards
      p.opacity = Math.random() * 0.5 + 0.25;
    } else {
      // 3. Shimmering Gold Dust Sparkles
      p.type = 'sparkle';
      p.size = Math.random() * 5 + 3;
      p.color = sparkleColors[Math.floor(Math.random() * sparkleColors.length)];
      p.vx = Math.random() * 0.4 - 0.2;
      p.vy = Math.random() * 0.3 + 0.1; // Gentle falling drift
      p.opacity = Math.random() * 0.8 + 0.2;
      p.pulseSpeed = Math.random() * 0.04 + 0.02;
      p.pulsePhase = Math.random() * Math.PI;
    }

    // Exploding particles settings
    if (!isAmbient) {
      const burstAngle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 7 + 3.5;
      p.vx = Math.cos(burstAngle) * speed;
      p.vy = Math.sin(burstAngle) * speed - 1.2;
      p.life = 1.0;
      p.decay = Math.random() * 0.018 + 0.009;
      p.opacity = 1.0;
      
      p.type = forceType || (Math.random() > 0.45 ? 'heart' : 'sparkle');
      
      if (p.type === 'flower') {
        p.emoji = ['🌸', '🌹', '🌺', '🌻', '🌼', '🌷', '💐'][Math.floor(Math.random() * 7)];
        p.size = Math.random() * 14 + 14;
        p.spinSpeed = Math.random() * 0.08 - 0.04;
      } else {
        p.size = p.type === 'heart' ? Math.random() * 14 + 7 : Math.random() * 8 + 4;
      }
    }

    return p;
  }

  triggerBurst(x, y, count = 50, forceType = null) {
    // Prevent particle overload crash (Hard limit of 120 total particles)
    if (this.particles.length > 120) {
      this.particles.splice(0, this.particles.length - 120);
    }
    
    // Scale down spawn count on mobile phones to maintain smooth 60fps
    const spawnCount = window.innerWidth < 480 ? Math.min(count, 15) : count;
    
    for (let i = 0; i < spawnCount; i++) {
      this.particles.push(this.createParticle(false, x, y, forceType));
    }
  }

  start() {
    if (this.active) return;
    this.active = true;
    this.loop();
  }

  stop() {
    this.active = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }

  loop() {
    if (!this.active) return;
    this.update();
    this.draw();
    this.animationFrameId = requestAnimationFrame(() => this.loop());
  }

  update() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];

      if (p.isAmbient) {
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spinSpeed;

        if (p.type === 'bubble') {
          p.x += Math.sin(p.wobblePhase) * 0.35;
          p.wobblePhase += p.wobbleSpeed;
        } else if (p.type === 'sparkle') {
          p.opacity = 0.2 + Math.abs(Math.sin(p.pulsePhase)) * 0.8;
          p.pulsePhase += p.pulseSpeed;
        }

        // Standard boundary check (wrap-around)
        if (p.vy < 0) { // Rising UP (bubbles, hearts)
          if (p.y < -20 || p.x < -20 || p.x > this.width + 20) {
            this.particles[i] = this.createParticle(true);
          }
        } else { // Falling DOWN (sparkles)
          if (p.y > this.height + 20 || p.x < -20 || p.x > this.width + 20) {
            this.particles[i] = this.createParticle(true);
            this.particles[i].y = -10;
          }
        }
      } else {
        // Burst particle kinematics
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.15; // Gravity
        p.vx *= 0.97; // Drag
        p.angle += p.spinSpeed;
        p.life -= p.decay;
        p.opacity = p.life;

        if (p.life <= 0 || p.y > this.height + 20) {
          this.particles.splice(i, 1);
        }
      }
    }
  }

  draw() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    // Global text settings to prevent expensive re-evaluations and fix lag
    this.ctx.font = '24px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      this.ctx.save();
      this.ctx.globalAlpha = p.opacity;
      
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.angle);
      
      this.ctx.fillStyle = p.color;
      this.ctx.strokeStyle = p.color;

      if (p.type === 'bubble') {
        this.ctx.beginPath();
        this.ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        this.ctx.lineWidth = 1;
        this.ctx.stroke();
        
        // Reflective white highlight
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        this.ctx.beginPath();
        this.ctx.arc(-p.size / 5, -p.size / 5, p.size / 8, 0, Math.PI * 2);
        this.ctx.fill();

      } else if (p.type === 'sparkle') {
        // Glowing 4-point star sparkles
        this.ctx.shadowBlur = 6;
        this.ctx.shadowColor = p.color;
        
        this.ctx.beginPath();
        for (let j = 0; j < 4; j++) {
          this.ctx.lineTo(0, -p.size);
          this.ctx.rotate(Math.PI / 4);
          this.ctx.lineTo(0, -p.size * 0.28);
          this.ctx.rotate(Math.PI / 4);
        }
        this.ctx.closePath();
        this.ctx.fill();

      } else if (p.type === 'heart') {
        // Pastel Heart Shape
        const w = p.size;
        this.ctx.beginPath();
        this.ctx.moveTo(0, w / 4);
        this.ctx.bezierCurveTo(w / 2, -w / 2, w, w / 3, 0, w);
        this.ctx.bezierCurveTo(-w, w / 3, -w / 2, -w / 2, 0, w / 4);
        this.ctx.closePath();
        this.ctx.fill();
      } else if (p.type === 'flower') {
        // High-DPI Flower Emojis optimized using scale
        const scaleFactor = p.size / 16;
        this.ctx.scale(scaleFactor, scaleFactor);
        this.ctx.fillText(p.emoji, 0, 0);
      }

      this.ctx.restore();
    }
  }
}

window.ParticleSystem = ParticleSystem;

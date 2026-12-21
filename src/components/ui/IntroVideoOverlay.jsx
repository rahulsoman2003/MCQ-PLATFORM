import React, { useState, useEffect, useRef, useCallback } from 'react';

// ==========================================
// INTRO STARTUP ANIMATION OVERLAY COMPONENT (LIGHT & VIBRANT)
// ==========================================
export default function IntroVideoOverlay({ onComplete }) {
  const [currentTime, setCurrentTime] = useState(0);
  const [isClosing, setIsClosing] = useState(false);
  const [hasVideoFile, setHasVideoFile] = useState(true);
  const DURATION = 2.4; // 2.4s crisp startup animation

  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const animFrameRef = useRef(null);
  const startTimeRef = useRef(performance.now());
  const soundPlayedRef = useRef(false);

  const handleClose = useCallback(() => {
    if (isClosing) return;
    setIsClosing(true);
    setTimeout(() => {
      onComplete();
    }, 320);
  }, [isClosing, onComplete]);

  // Click anywhere or press any key to enter immediately
  useEffect(() => {
    const handleKeyDown = () => {
      handleClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleClose]);

  // Uplifting Startup Chime (Native Web Audio API)
  useEffect(() => {
    if (soundPlayedRef.current) return;
    soundPlayedRef.current = true;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        if (ctx.state === 'suspended') ctx.resume();
        const now = ctx.currentTime;
        const chord = [392.00, 523.25, 659.25, 783.99]; // G4, C5, E5, G5
        chord.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.07);
          gain.gain.setValueAtTime(0.0001, now + idx * 0.07);
          gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.07 + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.07 + 0.7);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.07);
          osc.stop(now + idx * 0.07 + 0.8);
        });
      }
    } catch (e) {}
  }, []);

  // 60 FPS HTML5 Canvas Startup Motion Graphics (Light Style with Vibrant Colors)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let running = true;

    const colorPalette = [
      '#0F766E', // Primary Teal
      '#2DD4BF', // Bright Teal Accent
      '#0F172A', // Deep Navy
      '#14b8a6', // Teal Light
      '#0284C7', // Soft Blue
      '#16A34A', // Soft Green
      '#D97706'  // Soft Amber
    ];

    const particleCount = 70;
    const particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random(),
        y: Math.random(),
        z: Math.random() * 0.9 + 0.1,
        speed: Math.random() * 0.0008 + 0.0003,
        radius: Math.random() * 2 + 1,
        color: colorPalette[i % colorPalette.length]
      });
    }

    let rotY = 0;
    const rotX = 0.28;

    const render = (now) => {
      if (!running) return;

      const elapsed = (now - startTimeRef.current) / 1000;
      setCurrentTime(Math.min(DURATION, elapsed));

      if (elapsed >= DURATION) {
        handleClose();
        return;
      }

      rotY += 0.045;

      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Pristine Light Gradient Backdrop
      const bgGrad = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, Math.max(w, h) * 0.75);
      bgGrad.addColorStop(0, '#ffffff');
      bgGrad.addColorStop(0.45, '#F8FAFC');
      bgGrad.addColorStop(0.85, '#CCFBF1');
      bgGrad.addColorStop(1, '#CCFBF1');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Soft Colorful Ambient Aurora Orbs
      const orbGrad1 = ctx.createRadialGradient(w * 0.35, h * 0.4, 10, w * 0.35, h * 0.4, 220);
      orbGrad1.addColorStop(0, 'rgba(15, 118, 110, 0.18)');
      orbGrad1.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = orbGrad1;
      ctx.beginPath();
      ctx.arc(w * 0.35, h * 0.4, 220, 0, Math.PI * 2);
      ctx.fill();

      const orbGrad2 = ctx.createRadialGradient(w * 0.65, h * 0.45, 10, w * 0.65, h * 0.45, 200);
      orbGrad2.addColorStop(0, 'rgba(45, 212, 191, 0.14)');
      orbGrad2.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = orbGrad2;
      ctx.beginPath();
      ctx.arc(w * 0.65, h * 0.45, 200, 0, Math.PI * 2);
      ctx.fill();

      // 3. Multi-Colored Floating Particles
      particles.forEach((p) => {
        p.x = (p.x + p.speed * 1.5) % 1;
        const px = p.x * w;
        const py = p.y * h;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.38 * p.z;
        ctx.beginPath();
        ctx.arc(px, py, p.radius * p.z, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
      });

      // 4. Central Holographic 3D Globe with Vibrant Color Accents
      const scaleEase = Math.min(1, elapsed / 0.5);
      const globeCX = w / 2;
      const globeCY = h / 2;
      const globeRadius = Math.min(w, h) * 0.28 * (0.85 + 0.15 * scaleEase);

      // Expanding Colorful Shockwaves
      const shockwave1 = (elapsed / DURATION);
      ctx.strokeStyle = `rgba(2, 132, 199, ${Math.max(0, 1 - shockwave1 * 1.1) * 0.42})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(globeCX, globeCY, globeRadius * (0.8 + shockwave1 * 1.8), 0, Math.PI * 2);
      ctx.stroke();

      const shockwave2 = ((elapsed + 0.35) / DURATION) % 1;
      ctx.strokeStyle = `rgba(99, 102, 241, ${Math.max(0, 1 - shockwave2 * 1.1) * 0.32})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(globeCX, globeCY, globeRadius * (0.65 + shockwave2 * 1.5), 0, Math.PI * 2);
      ctx.stroke();

      // Globe Atmosphere Halo
      const atmGrad = ctx.createRadialGradient(globeCX, globeCY, globeRadius * 0.75, globeCX, globeCY, globeRadius * 1.35);
      atmGrad.addColorStop(0, 'rgba(196, 154, 69, 0.2)');
      atmGrad.addColorStop(0.5, 'rgba(32, 37, 45, 0.12)');
      atmGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = atmGrad;
      ctx.beginPath();
      ctx.arc(globeCX, globeCY, globeRadius * 1.35, 0, Math.PI * 2);
      ctx.fill();

      // 3D Projection Helper
      const project3D = (lat, lon) => {
        const radLon = lon + rotY;
        const radLat = lat;
        const x = globeRadius * Math.cos(radLat) * Math.sin(radLon);
        const y = globeRadius * Math.sin(radLat);
        const z = globeRadius * Math.cos(radLat) * Math.cos(radLon);
        const yPrime = y * Math.cos(rotX) - z * Math.sin(rotX);
        const zPrime = y * Math.sin(rotX) + z * Math.cos(rotX);
        return {
          x: globeCX + x,
          y: globeCY - yPrime,
          z: zPrime,
          visible: zPrime > -globeRadius * 0.2
        };
      };

      // Longitude Meridians (Vibrant Royal Blue & Violet)
      const meridians = 10;
      ctx.lineWidth = 1.2;
      for (let m = 0; m < meridians; m++) {
        const lon = (m / meridians) * Math.PI * 2;
        ctx.beginPath();
        let started = false;
        for (let latDeg = -75; latDeg <= 75; latDeg += 12) {
          const lat = (latDeg * Math.PI) / 180;
          const p = project3D(lat, lon);
          if (p.visible) {
            const alpha = (p.z + globeRadius) / (2 * globeRadius);
            ctx.strokeStyle = `rgba(37, 99, 235, ${Math.max(0.1, alpha * 0.5)})`;
            if (!started) { ctx.moveTo(p.x, p.y); started = true; }
            else { ctx.lineTo(p.x, p.y); }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      // Latitude Parallels (Vibrant Cyan & Indigo)
      const lats = [-50, -25, 0, 25, 50];
      lats.forEach((latDeg) => {
        const lat = (latDeg * Math.PI) / 180;
        ctx.beginPath();
        let started = false;
        const isEquator = latDeg === 0;
        for (let lonDeg = 0; lonDeg <= 360; lonDeg += 10) {
          const lon = (lonDeg * Math.PI) / 180;
          const p = project3D(lat, lon);
          if (p.visible) {
            const alpha = (p.z + globeRadius) / (2 * globeRadius);
            if (isEquator) {
              ctx.strokeStyle = `rgba(2, 132, 199, ${Math.max(0.25, alpha * 0.85)})`;
              ctx.lineWidth = 2.2;
            } else {
              ctx.strokeStyle = `rgba(59, 130, 246, ${Math.max(0.08, alpha * 0.4)})`;
              ctx.lineWidth = 1.1;
            }
            if (!started) { ctx.moveTo(p.x, p.y); started = true; }
            else { ctx.lineTo(p.x, p.y); }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      });

      // Orbit 1 with Colorful Satellites (Emerald & Amber)
      ctx.save();
      ctx.translate(globeCX, globeCY);
      ctx.rotate(-0.32);
      ctx.beginPath();
      ctx.ellipse(0, 0, globeRadius * 1.35, globeRadius * 0.4, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(196, 154, 69, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Emerald satellite
      const satAngle1 = rotY * 2.2;
      const satX1 = globeRadius * 1.35 * Math.cos(satAngle1);
      const satY1 = globeRadius * 0.4 * Math.sin(satAngle1);
      ctx.fillStyle = '#10b981';
      ctx.shadowColor = '#10b981';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(satX1, satY1, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Amber satellite
      const satAngle2 = satAngle1 + Math.PI;
      const satX2 = globeRadius * 1.35 * Math.cos(satAngle2);
      const satY2 = globeRadius * 0.4 * Math.sin(satAngle2);
      ctx.fillStyle = '#f59e0b';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(satX2, satY2, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.restore();

      // Orbit 2 with Vivid Magenta Satellite
      ctx.save();
      ctx.translate(globeCX, globeCY);
      ctx.rotate(0.4);
      ctx.beginPath();
      ctx.ellipse(0, 0, globeRadius * 1.25, globeRadius * 0.36, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 5]);
      ctx.stroke();
      ctx.setLineDash([]);

      const satAngle3 = rotY * 1.7;
      const satX3 = globeRadius * 1.25 * Math.cos(satAngle3);
      const satY3 = globeRadius * 0.36 * Math.sin(satAngle3);
      ctx.fillStyle = '#ec4899';
      ctx.shadowColor = '#ec4899';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(satX3, satY3, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.restore();

      ctx.restore();
      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      running = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [handleClose]);

  return (
    <div 
      className={`intro-video-overlay ${isClosing ? 'closing' : ''}`}
      onClick={handleClose}
      title="Click anywhere to skip"
    >
      {/* 3D Motion Canvas */}
      <div className="intro-canvas-container">
        <canvas ref={canvasRef} className="intro-canvas"></canvas>
        <video 
          ref={videoRef}
          src="intro.mp4"
          playsInline
          autoPlay
          muted
          onError={() => setHasVideoFile(false)}
          style={{ display: hasVideoFile ? 'block' : 'none', position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85, zIndex: 2 }}
        />
      </div>

      {/* Subtle Top Skip Button */}
      <div className="intro-top-bar">
        <button className="intro-skip-pill" onClick={handleClose}>
          Skip <span>➔</span>
        </button>
      </div>

      {/* Cinematic Startup Brand Center */}
      <div className="intro-center-branding">
        <div className="intro-emblem">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
          </svg>
        </div>
        <div className="intro-tagline-badge">
          GLOBAL NEWS &amp; INTELLIGENCE
        </div>
        <h1 className="intro-hero-title">
          DAILY CURRENT AFFAIRS
        </h1>
        <div className="intro-hero-subtitle">
          Date-wise MCQ Study &amp; Test Platform
        </div>
        <div className="intro-status-text">
          {currentTime < 1.8 ? 'INITIALIZING PLATFORM...' : 'READY'}
        </div>
      </div>
    </div>
  );
}


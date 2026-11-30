import React, { useEffect, useRef } from 'react';
import { useTheme, THEMES } from '../context/ThemeContext';

export default function BioLabBackground() {
  const { theme } = useTheme();
  const canvasRef = useRef(null);

  useEffect(() => {
    if (theme !== THEMES.BIOLAB) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Floating Bio-Molecular Nodes
    const moleculeCount = 35;
    const molecules = Array.from({ length: moleculeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      radius: Math.random() * 2.8 + 1.2,
      pulse: Math.random() * Math.PI,
    }));

    let helixAngle = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Deep Biotech radial ambient glow
      const gradient = ctx.createRadialGradient(
        width * 0.5,
        height * 0.45,
        100,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.8
      );
      gradient.addColorStop(0, '#042f2e'); // Deep biotech emerald-teal
      gradient.addColorStop(0.5, '#02181d'); // Bio-cyan dark
      gradient.addColorStop(1, '#020617'); // Pitch space dark
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // 1. Draw Synaptic Molecular Network
      ctx.lineWidth = 0.6;
      for (let i = 0; i < molecules.length; i++) {
        const m1 = molecules[i];
        m1.x += m1.vx;
        m1.y += m1.vy;
        m1.pulse += 0.02;

        if (m1.x < 0) m1.x = width;
        if (m1.x > width) m1.x = 0;
        if (m1.y < 0) m1.y = height;
        if (m1.y > height) m1.y = 0;

        // Draw connections
        for (let j = i + 1; j < molecules.length; j++) {
          const m2 = molecules[j];
          const dx = m1.x - m2.x;
          const dy = m1.y - m2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 140) {
            const alpha = (1 - dist / 140) * 0.22;
            ctx.strokeStyle = `rgba(45, 212, 191, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(m1.x, m1.y);
            ctx.lineTo(m2.x, m2.y);
            ctx.stroke();
          }
        }

        // Draw Node
        const currentRadius = m1.radius + Math.sin(m1.pulse) * 0.6;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.7)';
        ctx.beginPath();
        ctx.arc(m1.x, m1.y, Math.max(1, currentRadius), 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Draw 3D Rotating DNA Double Helix on the Sides
      // Left and Right helices
      const helixPositions = [width * 0.08, width * 0.92];
      const numRungs = 40;
      const rungSpacing = height / (numRungs - 2);
      const helixRadius = Math.min(width * 0.05, 55);

      helixPositions.forEach((centerX, sideIdx) => {
        const direction = sideIdx === 0 ? 1 : -1;
        for (let i = 0; i < numRungs; i++) {
          const y = i * rungSpacing - 20;
          const theta = helixAngle * direction + i * 0.28;

          // 3D projection: x = cos(theta)*radius, depth z = sin(theta)
          const cosTheta = Math.cos(theta);
          const sinTheta = Math.sin(theta);

          const x1 = centerX + cosTheta * helixRadius;
          const x2 = centerX - cosTheta * helixRadius;
          const zDepth = sinTheta; // -1 to 1

          // Depth-based opacity and size
          const alpha1 = 0.25 + ((zDepth + 1) / 2) * 0.55;
          const alpha2 = 0.25 + ((-zDepth + 1) / 2) * 0.55;

          // Base-pair connecting rung
          ctx.strokeStyle = `rgba(45, 212, 191, ${0.12 + Math.abs(zDepth) * 0.2})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(x1, y);
          ctx.lineTo(x2, y);
          ctx.stroke();

          // Strand 1 Nucleotide (Glowing Teal)
          ctx.fillStyle = `rgba(20, 184, 166, ${alpha1})`;
          ctx.beginPath();
          ctx.arc(x1, y, 2.5 + (zDepth + 1) * 1.2, 0, Math.PI * 2);
          ctx.fill();

          // Strand 2 Nucleotide (Glowing Cyan)
          ctx.fillStyle = `rgba(56, 189, 248, ${alpha2})`;
          ctx.beginPath();
          ctx.arc(x2, y, 2.5 + (-zDepth + 1) * 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      helixAngle += 0.016;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [theme]);

  if (theme !== THEMES.BIOLAB) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none w-full h-full"
      style={{ opacity: 0.95 }}
    />
  );
}

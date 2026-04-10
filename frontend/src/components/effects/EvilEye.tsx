"use client";
import React, { useEffect, useRef } from 'react';

export interface EvilEyeProps {
  eyeColor?: string;
  intensity?: number;
  pupilSize?: number;
  irisWidth?: number;
  glowIntensity?: number;
  scale?: number;
  noiseScale?: number;
  pupilFollow?: number;
  flameSpeed?: number;
  backgroundColor?: string;
}

export function EvilEye({
  eyeColor = "#FF6F37",
  intensity = 0.8,
  pupilSize = 0.2,
  irisWidth = 0.35,
  glowIntensity = 0.35,
  scale = 0.6,
  noiseScale = 1.2,
  pupilFollow = 1,
  flameSpeed = 1.3,
  backgroundColor = "#000000"
}: EvilEyeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width = canvas.parentElement?.clientWidth || 400;
    const h = canvas.height = canvas.parentElement?.clientHeight || 400;
    let time = 0;
    
    let mx = w/2;
    let my = h/2;

    const onMouse = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
    };
    window.addEventListener('mousemove', onMouse);

    let animationId: number;

    const render = () => {
      ctx.clearRect(0, 0, w, h);
      if (backgroundColor && backgroundColor !== 'transparent') {
        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, w, h);
      }
      
      ctx.save();
      ctx.translate(w/2, h/2);
      ctx.scale(scale, scale);

      const outerRad = Math.min(w, h) * 0.4;
      const innerRad = outerRad * irisWidth;
      const pupil = innerRad * pupilSize;

      ctx.shadowColor = eyeColor;
      ctx.shadowBlur = outerRad * glowIntensity * Math.abs(Math.sin(time*0.1) + 1);

      ctx.beginPath();
      ctx.arc(0, 0, innerRad, 0, Math.PI * 2);
      ctx.fillStyle = eyeColor;
      ctx.fill();

      // Pupil moves slightly towards mouse
      const maxDistance = innerRad - pupil - 5;
      const dx = mx - w/2;
      const dy = my - h/2;
      const distance = Math.sqrt(dx*dx + dy*dy);
      
      let pX = 0;
      let pY = 0;
      if (distance > 0) {
        const moveDist = Math.min(distance * 0.1 * pupilFollow, maxDistance);
        pX = (dx / distance) * moveDist;
        pY = (dy / distance) * moveDist;
      }

      ctx.beginPath();
      ctx.arc(pX, pY, pupil, 0, Math.PI * 2);
      ctx.fillStyle = "#000";
      ctx.shadowBlur = 0;
      ctx.fill();

      ctx.strokeStyle = eyeColor;
      ctx.lineWidth = 6;
      for(let i = 0; i < 40; i++) {
        const angle = (i / 40) * Math.PI * 2;
        const flameOffset = Math.sin(time * flameSpeed + i * noiseScale) * 25 * intensity;
        const startRad = innerRad + 5;
        const endRad = startRad + 40 + flameOffset;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle)*startRad, Math.sin(angle)*startRad);
        ctx.lineTo(Math.cos(angle)*endRad, Math.sin(angle)*endRad);
        ctx.stroke();
      }

      ctx.restore();
      time += 0.1;
      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('mousemove', onMouse);
      cancelAnimationFrame(animationId);
    };
  }, [eyeColor, intensity, pupilSize, irisWidth, glowIntensity, scale, noiseScale, pupilFollow, flameSpeed, backgroundColor]);

  return <canvas ref={canvasRef} style={{ width: '100%', height: '100%', background: backgroundColor, pointerEvents: 'none' }} />;
}

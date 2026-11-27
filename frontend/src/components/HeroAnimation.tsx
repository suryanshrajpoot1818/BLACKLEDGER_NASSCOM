import React, { useEffect, useRef } from 'react';

export const HeroAnimation: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 800);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 600);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };

    window.addEventListener('resize', handleResize);

    // Nodes representing transaction endpoints (cards, merchant gateways)
    const nodeCount = 38;
    const nodes: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      isFraud: boolean;
      pulse: number;
    }> = [];

    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        radius: Math.random() * 2 + 1.5,
        isFraud: i % 8 === 0, // A few flagged nodes
        pulse: Math.random() * Math.PI * 2,
      });
    }

    // Packet pulses moving between connected nodes
    const packets: Array<{
      from: number;
      to: number;
      progress: number;
      speed: number;
      isFraud: boolean;
    }> = [];

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw subtle connecting lines
      for (let i = 0; i < nodes.length; i++) {
        const n1 = nodes[i];
        n1.x += n1.vx;
        n1.y += n1.vy;
        n1.pulse += 0.03;

        // Bounce from edges
        if (n1.x < 0 || n1.x > width) n1.vx *= -1;
        if (n1.y < 0 || n1.y > height) n1.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const n2 = nodes[j];
          const dx = n1.x - n2.x;
          const dy = n1.y - n2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 140) {
            const alpha = (1 - dist / 140) * 0.18;
            ctx.beginPath();
            ctx.moveTo(n1.x, n1.y);
            ctx.lineTo(n2.x, n2.y);
            ctx.strokeStyle = n1.isFraud || n2.isFraud
              ? `rgba(217, 120, 69, ${alpha * 1.5})`
              : `rgba(197, 243, 107, ${alpha})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();

            // Occasionally spawn packet
            if (Math.random() < 0.002 && packets.length < 15) {
              packets.push({
                from: i,
                to: j,
                progress: 0,
                speed: 0.008 + Math.random() * 0.008,
                isFraud: n1.isFraud || n2.isFraud,
              });
            }
          }
        }

        // Draw node
        ctx.beginPath();
        const pulseFactor = Math.sin(n1.pulse) * 0.5 + 1;
        ctx.arc(n1.x, n1.y, n1.radius * pulseFactor, 0, Math.PI * 2);
        if (n1.isFraud) {
          ctx.fillStyle = '#E36D63';
          ctx.shadowColor = '#E36D63';
          ctx.shadowBlur = 6;
        } else {
          ctx.fillStyle = '#C5F36B';
          ctx.shadowColor = '#C5F36B';
          ctx.shadowBlur = 4;
        }
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Draw animated packets (transactions flowing)
      for (let p = packets.length - 1; p >= 0; p--) {
        const pkt = packets[p];
        pkt.progress += pkt.speed;

        if (pkt.progress >= 1) {
          packets.splice(p, 1);
          continue;
        }

        const n1 = nodes[pkt.from];
        const n2 = nodes[pkt.to];
        if (!n1 || !n2) continue;

        const curX = n1.x + (n2.x - n1.x) * pkt.progress;
        const curY = n1.y + (n2.y - n1.y) * pkt.progress;

        ctx.beginPath();
        ctx.arc(curX, curY, pkt.isFraud ? 2.5 : 2, 0, Math.PI * 2);
        ctx.fillStyle = pkt.isFraud ? '#D97845' : '#C5F36B';
        ctx.shadowColor = pkt.isFraud ? '#D97845' : '#C5F36B';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
    />
  );
};

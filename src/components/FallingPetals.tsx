import { useEffect, useRef } from 'react';

interface Petal {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  flutterSpeed: number;
  flutterRange: number;
  color: string;
}

export default function FallingPetals() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let petals: Petal[] = [];
    const maxPetals = 45;

    // Soft romantic petal colors (pale pink, soft rose, coral pink)
    const petalColors = [
      'rgba(251, 113, 133, 0.55)', // Rose-400
      'rgba(244, 63, 94, 0.45)',   // Rose-500
      'rgba(253, 164, 175, 0.65)', // Rose-300
      'rgba(254, 205, 211, 0.70)', // Rose-200
      'rgba(244, 114, 182, 0.50)', // Pink-400
    ];

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Create a new petal
    const createPetal = (isInitial = false): Petal => {
      const size = Math.random() * 8 + 8; // Size between 8px and 16px
      return {
        x: Math.random() * canvas.width,
        y: isInitial ? Math.random() * canvas.height : -20,
        size: size,
        speedY: Math.random() * 1.2 + 0.8, // Slow gentle falling
        speedX: Math.random() * 0.5 - 0.25, // Light drift
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() * 0.02 - 0.01) * 1.5,
        opacity: Math.random() * 0.4 + 0.5, // 0.5 to 0.9 opacity
        flutterSpeed: Math.random() * 0.03 + 0.01,
        flutterRange: Math.random() * 3 + 1,
        color: petalColors[Math.floor(Math.random() * petalColors.length)],
      };
    };

    // Populate initial petals
    for (let i = 0; i < maxPetals; i++) {
      petals.push(createPetal(true));
    }

    const drawPetal = (ctx: CanvasRenderingContext2D, petal: Petal) => {
      ctx.save();
      ctx.translate(petal.x, petal.y);
      ctx.rotate(petal.rotation);
      ctx.beginPath();
      
      // Draw a organic rose petal shape (curved heart/tear-drop)
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-petal.size / 2, -petal.size / 2, -petal.size, petal.size / 3, 0, petal.size);
      ctx.bezierCurveTo(petal.size, petal.size / 3, petal.size / 2, -petal.size / 2, 0, 0);
      
      ctx.fillStyle = petal.color;
      ctx.globalAlpha = petal.opacity;
      ctx.fill();

      // Add a subtle middle crease/shade for realism
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-petal.size * 0.1, petal.size * 0.4, 0, petal.size);
      ctx.strokeStyle = 'rgba(225, 29, 72, 0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.restore();
    };

    const updateAndDraw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      petals.forEach((petal, index) => {
        // Update position
        petal.y += petal.speedY;
        // Flutter effect (sway left and right)
        petal.x += petal.speedX + Math.sin(petal.y * petal.flutterSpeed) * (petal.flutterRange * 0.15);
        petal.rotation += petal.rotationSpeed;

        // Reset petal if it goes off screen
        if (petal.y > canvas.height + 20 || petal.x < -20 || petal.x > canvas.width + 20) {
          petals[index] = createPetal(false);
        }

        drawPetal(ctx, petal);
      });

      animationFrameId = requestAnimationFrame(updateAndDraw);
    };

    updateAndDraw();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-30"
      style={{ mixBlendMode: 'normal' }}
    />
  );
}

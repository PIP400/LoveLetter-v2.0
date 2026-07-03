import { useEffect, useRef } from 'react';

interface FlowersCanvasProps {
  isBlooming: boolean;
  waterCount?: number;
  fertilizerCount?: number;
}

interface Point {
  x: number;
  y: number;
}

interface Leaf {
  t: number; // Position along the stem (0 to 1)
  side: 'left' | 'right';
  targetSize: number;
  currentSize: number;
  angle: number;
}

interface Flower {
  t: number; // Position along the stem (0 to 1)
  type: 'rose' | 'bluebell' | 'daisy';
  targetSize: number;
  currentSize: number;
  color: string;
}

class FlowerStem {
  points: Point[] = [];
  targetLength = 0;
  currentLength = 0;
  width = 2.5;
  color = '#2d5a27'; // Cozy leaf green
  leaves: Leaf[] = [];
  flowers: Flower[] = [];
  startPoint: Point;
  control1: Point;
  control2: Point;
  endPoint: Point;

  constructor(start: Point, c1: Point, c2: Point, end: Point) {
    this.startPoint = start;
    this.control1 = c1;
    this.control2 = c2;
    this.endPoint = end;

    // Generate path points using cubic bezier
    const segments = 100;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const x = this.bezier(t, start.x, c1.x, c2.x, end.x);
      const y = this.bezier(t, start.y, c1.y, c2.y, end.y);
      this.points.push({ x, y });
    }

    // Generate some leaves along the path
    const numLeaves = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < numLeaves; i++) {
      this.leaves.push({
        t: 0.2 + (i * 0.2) + Math.random() * 0.1,
        side: Math.random() > 0.5 ? 'left' : 'right',
        targetSize: 8 + Math.random() * 8,
        currentSize: 0,
        angle: Math.random() * 0.4 + 0.5
      });
    }

    // Generate flowers
    const numFlowers = 1 + Math.floor(Math.random() * 2);
    for (let i = 0; i < numFlowers; i++) {
      const flowerType = Math.random() > 0.6 ? 'rose' : (Math.random() > 0.5 ? 'bluebell' : 'daisy');
      const flowerColors = {
        rose: ['#e11d48', '#fb7185', '#be123c', '#db2777', '#f43f5e'][Math.floor(Math.random() * 5)],
        bluebell: ['#6366f1', '#818cf8', '#4f46e5', '#3b82f6', '#1d4ed8'][Math.floor(Math.random() * 5)],
        daisy: ['#fef08a', '#facc15', '#ffffff', '#eab308', '#fef08a'][Math.floor(Math.random() * 5)]
      };

      this.flowers.push({
        t: 0.5 + (i * 0.4) + Math.random() * 0.1,
        type: flowerType,
        targetSize: 12 + Math.random() * 10,
        currentSize: 0,
        color: flowerColors[flowerType]
      });
    }
  }

  private bezier(t: number, p0: number, p1: number, p2: number, p3: number) {
    const cX = 3 * (p1 - p0);
    const bX = 3 * (p2 - p1) - cX;
    const aX = p3 - p0 - cX - bX;
    return (aX * Math.pow(t, 3)) + (bX * Math.pow(t, 2)) + (cX * t) + p0;
  }

  update(growSpeed: number) {
    if (this.currentLength < 1) {
      this.currentLength += growSpeed;
      if (this.currentLength > 1) this.currentLength = 1;
    }

    // Update leaves
    this.leaves.forEach(leaf => {
      if (this.currentLength >= leaf.t) {
        if (leaf.currentSize < leaf.targetSize) {
          leaf.currentSize += growSpeed * 25;
          if (leaf.currentSize > leaf.targetSize) leaf.currentSize = leaf.targetSize;
        }
      }
    });

    // Update flowers
    this.flowers.forEach(flower => {
      if (this.currentLength >= flower.t) {
        if (flower.currentSize < flower.targetSize) {
          flower.currentSize += growSpeed * 20;
          if (flower.currentSize > flower.targetSize) flower.currentSize = flower.targetSize;
        }
      }
    });
  }

  draw(ctx: CanvasRenderingContext2D, windOffset: number) {
    const visiblePointsCount = Math.floor(this.points.length * this.currentLength);
    if (visiblePointsCount < 2) return;

    ctx.save();

    const getSwayedPoint = (p: Point, index: number): Point => {
      const factor = index / this.points.length;
      return {
        x: p.x + Math.sin(windOffset + factor * 2) * (factor * 12),
        y: p.y
      };
    };

    // Draw stem
    ctx.beginPath();
    const firstPoint = getSwayedPoint(this.points[0], 0);
    ctx.moveTo(firstPoint.x, firstPoint.y);

    for (let i = 1; i < visiblePointsCount; i++) {
      const pt = getSwayedPoint(this.points[i], i);
      ctx.lineTo(pt.x, pt.y);
    }

    ctx.strokeStyle = this.color;
    ctx.lineWidth = this.width;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Draw leaves
    this.leaves.forEach(leaf => {
      if (this.currentLength < leaf.t || leaf.currentSize <= 0) return;

      const ptIndex = Math.floor(this.points.length * leaf.t);
      if (ptIndex >= visiblePointsCount) return;

      const stemPt = getSwayedPoint(this.points[ptIndex], ptIndex);
      const prevPt = getSwayedPoint(this.points[Math.max(0, ptIndex - 1)], Math.max(0, ptIndex - 1));
      const nextPt = getSwayedPoint(this.points[Math.min(this.points.length - 1, ptIndex + 1)], Math.min(this.points.length - 1, ptIndex + 1));
      const stemAngle = Math.atan2(nextPt.y - prevPt.y, nextPt.x - prevPt.x);

      const sideSign = leaf.side === 'left' ? -1 : 1;
      const leafAngle = stemAngle + (sideSign * leaf.angle);

      ctx.save();
      ctx.translate(stemPt.x, stemPt.y);
      ctx.rotate(leafAngle);

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-leaf.currentSize / 2, leaf.currentSize / 2, 0, leaf.currentSize);
      ctx.quadraticCurveTo(leaf.currentSize / 2, leaf.currentSize / 2, 0, 0);
      ctx.fillStyle = '#3a7d44';
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, leaf.currentSize);
      ctx.strokeStyle = '#1e3f20';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      ctx.restore();
    });

    // Draw flowers
    this.flowers.forEach(flower => {
      if (this.currentLength < flower.t || flower.currentSize <= 0) return;

      const ptIndex = Math.floor(this.points.length * flower.t);
      if (ptIndex >= visiblePointsCount) return;

      const stemPt = getSwayedPoint(this.points[ptIndex], ptIndex);

      ctx.save();
      ctx.translate(stemPt.x, stemPt.y);

      if (flower.type === 'rose') {
        this.drawRose(ctx, flower.currentSize, flower.color);
      } else if (flower.type === 'bluebell') {
        this.drawBluebell(ctx, flower.currentSize, flower.color);
      } else {
        this.drawDaisy(ctx, flower.currentSize, flower.color);
      }

      ctx.restore();
    });

    ctx.restore();
  }

  private drawRose(ctx: CanvasRenderingContext2D, r: number, color: string) {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    const numLayers = 3;
    const petalsPerLayer = [5, 6, 7];
    let currentR = r * 0.5;

    for (let layer = 0; layer < numLayers; layer++) {
      const count = petalsPerLayer[layer];
      const radius = currentR;
      ctx.fillStyle = this.adjustColorBrightness(color, -layer * 15);

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (layer * 0.5);
        ctx.save();
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.arc(radius, 0, radius * 0.8, -Math.PI / 2, Math.PI / 2);
        ctx.fill();
        ctx.restore();
      }
      currentR += r * 0.25;
    }

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.15, 0, Math.PI * 2);
    ctx.fillStyle = '#eab308';
    ctx.fill();
  }

  private drawBluebell(ctx: CanvasRenderingContext2D, r: number, color: string) {
    ctx.rotate(Math.PI / 4);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-r * 0.6, r * 0.3, -r * 0.8, r * 1.2, -r * 0.4, r * 1.4);
    ctx.quadraticCurveTo(0, r * 1.1, r * 0.4, r * 1.4);
    ctx.bezierCurveTo(r * 0.8, r * 1.2, r * 0.6, r * 0.3, 0, 0);
    ctx.fillStyle = color;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-r * 0.1, r * 1.2);
    ctx.lineTo(-r * 0.15, r * 1.6);
    ctx.moveTo(r * 0.1, r * 1.2);
    ctx.lineTo(r * 0.15, r * 1.6);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-r * 0.15, r * 1.6, 2, 0, Math.PI * 2);
    ctx.arc(r * 0.15, r * 1.6, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#facc15';
    ctx.fill();
  }

  private drawDaisy(ctx: CanvasRenderingContext2D, r: number, color: string) {
    const numPetals = 8;
    ctx.fillStyle = color;

    for (let i = 0; i < numPetals; i++) {
      const angle = (i / numPetals) * Math.PI * 2;
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.ellipse(r * 0.7, 0, r * 0.5, r * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = '#eab308';
    ctx.fill();
  }

  private adjustColorBrightness(hex: string, percent: number): string {
    let R = parseInt(hex.substring(1, 3), 16);
    let G = parseInt(hex.substring(3, 5), 16);
    let B = parseInt(hex.substring(5, 7), 16);

    R = Math.max(0, Math.min(255, R + percent));
    G = Math.max(0, Math.min(255, G + percent));
    B = Math.max(0, Math.min(255, B + percent));

    const rHex = R.toString(16).padStart(2, '0');
    const gHex = G.toString(16).padStart(2, '0');
    const bHex = B.toString(16).padStart(2, '0');

    return `#${rHex}${gHex}${bHex}`;
  }
}

// Swirling Vine for Fertilizer Feature
class SwirlingVine {
  points: Point[] = [];
  currentLength = 0;
  width = 2.0;
  color = '#1b4332'; // Deep forest vine green
  amplitude: number;
  phase: number;

  constructor(start: Point, target: Point) {
    this.amplitude = 20 + Math.random() * 30;
    this.phase = Math.random() * Math.PI * 2;

    const dx = target.x - start.x;
    const dy = target.y - start.y;
    const steps = 120;

    for (let i = 0; i <= steps; i++) {
      const fraction = i / steps;
      const rx = start.x + dx * fraction;
      const ry = start.y + dy * fraction;

      const angle = Math.atan2(dy, dx);
      // Adds a swirling helical effect
      const swirl = Math.sin(fraction * Math.PI * 6 + this.phase) * this.amplitude * Math.sin(fraction * Math.PI);

      this.points.push({
        x: rx - Math.sin(angle) * swirl,
        y: ry + Math.cos(angle) * swirl
      });
    }
  }

  update(speed: number) {
    if (this.currentLength < 1) {
      this.currentLength += speed;
      if (this.currentLength > 1) this.currentLength = 1;
    }
  }

  draw(ctx: CanvasRenderingContext2D, windOffset: number) {
    const visibleCount = Math.floor(this.points.length * this.currentLength);
    if (visibleCount < 2) return;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(this.points[0].x, this.points[0].y);

    for (let i = 1; i < visibleCount; i++) {
      const p = this.points[i];
      const sway = Math.sin(windOffset + i * 0.04) * (i / this.points.length) * 5;
      ctx.lineTo(p.x + sway, p.y);
    }

    ctx.strokeStyle = this.color;
    ctx.lineWidth = this.width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Draw beautiful baby leaves
    for (let i = 12; i < visibleCount - 8; i += 12) {
      const p = this.points[i];
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(i * 0.1 + Math.sin(windOffset) * 0.1);
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 3.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#2d6a4f';
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }
}

export default function FlowersCanvas({ isBlooming, waterCount = 0, fertilizerCount = 0 }: FlowersCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stemsRef = useRef<FlowerStem[]>([]);
  const vinesRef = useRef<SwirlingVine[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let windOffset = 0;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initializeStemsAndVines();
    };

    const initializeStemsAndVines = () => {
      const w = canvas.width;
      const h = canvas.height;

      const baseStems = [
        // Left bottom corner growing up and right
        new FlowerStem(
          { x: -10, y: h + 10 },
          { x: w * 0.1, y: h * 0.8 },
          { x: w * 0.12, y: h * 0.6 },
          { x: w * 0.18, y: h * 0.45 }
        ),
        new FlowerStem(
          { x: 20, y: h + 10 },
          { x: w * 0.05, y: h * 0.95 },
          { x: w * 0.08, y: h * 0.75 },
          { x: w * 0.11, y: h * 0.6 }
        ),
        // Right bottom corner growing up and left
        new FlowerStem(
          { x: w + 10, y: h + 10 },
          { x: w * 0.9, y: h * 0.8 },
          { x: w * 0.88, y: h * 0.65 },
          { x: w * 0.82, y: h * 0.5 }
        ),
        new FlowerStem(
          { x: w - 30, y: h + 10 },
          { x: w * 0.95, y: h * 0.9 },
          { x: w * 0.92, y: h * 0.8 },
          { x: w * 0.89, y: h * 0.65 }
        ),
        // A little delicate spray from middle-left side
        new FlowerStem(
          { x: -10, y: h * 0.5 },
          { x: w * 0.05, y: h * 0.5 },
          { x: w * 0.08, y: h * 0.48 },
          { x: w * 0.12, y: h * 0.42 }
        ),
        // A little delicate spray from middle-right side
        new FlowerStem(
          { x: w + 10, y: h * 0.52 },
          { x: w * 0.95, y: h * 0.51 },
          { x: w * 0.92, y: h * 0.47 },
          { x: w * 0.86, y: h * 0.43 }
        )
      ];

      // Stems list initialization
      if (stemsRef.current.length === 0) {
        stemsRef.current = baseStems;
      }

      // 1. Water buds - spawn random flowers on the left, right, and bottom borders
      const currentStemsCount = stemsRef.current.length;
      const targetStemsCount = 6 + (waterCount || 0);

      if (currentStemsCount < targetStemsCount) {
        const needed = targetStemsCount - currentStemsCount;
        for (let i = 0; i < needed; i++) {
          const spawnLoc = Math.random();
          let start: Point;
          let c1: Point;
          let c2: Point;
          let end: Point;

          if (spawnLoc < 0.4) {
            // Spawn bottom
            const startX = w * 0.2 + Math.random() * (w * 0.6);
            const targetX = startX + (Math.random() * 160 - 80);
            start = { x: startX, y: h + 15 };
            c1 = { x: startX + (Math.random() * 80 - 40), y: h * 0.85 };
            c2 = { x: targetX - (Math.random() * 80 - 40), y: h * 0.7 };
            end = { x: targetX, y: h * 0.4 + Math.random() * (h * 0.2) };
          } else if (spawnLoc < 0.7) {
            // Spawn Left side
            const startY = h * 0.2 + Math.random() * (h * 0.6);
            const targetY = startY + (Math.random() * 120 - 60);
            start = { x: -15, y: startY };
            c1 = { x: w * 0.08, y: startY + (Math.random() * 40 - 20) };
            c2 = { x: w * 0.15, y: targetY - (Math.random() * 40 - 20) };
            end = { x: w * 0.25, y: targetY };
          } else {
            // Spawn Right side
            const startY = h * 0.2 + Math.random() * (h * 0.6);
            const targetY = startY + (Math.random() * 120 - 60);
            start = { x: w + 15, y: startY };
            c1 = { x: w * 0.92, y: startY + (Math.random() * 40 - 20) };
            c2 = { x: w * 0.85, y: targetY - (Math.random() * 40 - 20) };
            end = { x: w * 0.75, y: targetY };
          }

          stemsRef.current.push(new FlowerStem(start, c1, c2, end));
        }
      }

      // 2. Fertilizer buds - generate swirling, long twirling vines
      vinesRef.current = [];
      const vineCount = fertilizerCount || 0;
      for (let i = 0; i < vineCount; i++) {
        // Vines swirl up from the edges, moving closer and closer to the letter center
        const spawnEdge = i % 4;
        let start: Point;
        let target: Point;

        if (spawnEdge === 0) {
          // Bottom left
          start = { x: -10, y: h * 0.9 };
          // Target moves closer to center as fertilizer increases
          target = { x: w * 0.35, y: h * 0.5 };
        } else if (spawnEdge === 1) {
          // Bottom right
          start = { x: w + 10, y: h * 0.9 };
          target = { x: w * 0.65, y: h * 0.5 };
        } else if (spawnEdge === 2) {
          // Left middle
          start = { x: -10, y: h * 0.3 };
          target = { x: w * 0.4, y: h * 0.4 };
        } else {
          // Right middle
          start = { x: w + 10, y: h * 0.3 };
          target = { x: w * 0.6, y: h * 0.4 };
        }

        vinesRef.current.push(new SwirlingVine(start, target));
      }
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      windOffset += 0.012;

      // Update and draw normal flower stems
      const growSpeed = isBlooming ? 0.008 : 0.002;
      stemsRef.current.forEach(stem => {
        if (isBlooming) {
          stem.update(growSpeed);
        }
        stem.draw(ctx, windOffset);
      });

      // Update and draw fertilizer vines
      vinesRef.current.forEach(vine => {
        vine.update(0.005);
        vine.draw(ctx, windOffset);
      });

      // Grow beautiful roots wrap around the letter box in center if fertilizer is high
      if (fertilizerCount >= 5 && isBlooming) {
        const w = canvas.width;
        const h = canvas.height;
        ctx.save();
        ctx.strokeStyle = '#0f2d1e';
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(0,0,0,0.3)';
        ctx.shadowBlur = 8;

        const lx = w * 0.2;
        const rx = w * 0.8;
        const ty = h * 0.15;
        const by = h * 0.85;

        // Draw wrapping root frame
        ctx.beginPath();
        // Left root hugging
        ctx.moveTo(lx, by + 10);
        ctx.bezierCurveTo(lx - 20, h * 0.5, lx + 20, ty - 20, w * 0.5, ty);
        // Right root hugging
        ctx.moveTo(rx, by + 10);
        ctx.bezierCurveTo(rx + 20, h * 0.5, rx - 20, ty - 20, w * 0.5, ty);
        ctx.stroke();

        // Draw some little leaf shoots growing on the wrapping roots
        ctx.fillStyle = '#1b4332';
        for (let j = 0; j < 6; j++) {
          const py = ty + (by - ty) * (j / 5);
          ctx.beginPath();
          ctx.arc(lx + Math.sin(py * 0.05) * 10, py, 4, 0, Math.PI * 2);
          ctx.arc(rx - Math.sin(py * 0.05) * 10, py, 4, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isBlooming, waterCount, fertilizerCount]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-10"
    />
  );
}

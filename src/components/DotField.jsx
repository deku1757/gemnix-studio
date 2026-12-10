
import { useEffect, useRef } from "react";

const ANCHOR = 24;
const COUPLING = 300;
const DAMPING = 3.2;
const POINTER_RADIUS = 95;
const POINTER_GAIN = 18;
const SHOCK_SPEED = 560;
const SHOCK_FORCE = 4200;
const SHOCK_WIDTH = 38;

export default function DotField({
  spacing = 17,
  interactive = true,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let animationId = 0;
    let lastTime = 0;
    let accumulator = 0;
    let time = 0;
    let field = null;

    const STEP = 1 / 120;

    const pointer = {
      x: 0,
      y: 0,
      lastX: 0,
      lastY: 0,
      inside: false,
    };

    const shocks = [];

    const createField = () => {
      const cols = Math.ceil(width / spacing) + 3;
      const rows = Math.ceil(height / spacing) + 3;
      const count = cols * rows;

      field = {
        cols,
        rows,
        ox: new Float32Array(count),
        oy: new Float32Array(count),
        vx: new Float32Array(count),
        vy: new Float32Array(count),
        ax: new Float32Array(count),
        ay: new Float32Array(count),
        tone: new Float32Array(count),
        originX: (width - (cols - 1) * spacing) / 2,
        originY: (height - (rows - 1) * spacing) / 2,
      };

      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i;

          const x = field.originX + i * spacing;
          const y = field.originY + j * spacing;

          const noise =
            Math.sin(x * 0.009) * Math.cos(y * 0.008) * 0.5 + 0.5;

          field.tone[k] = noise;
        }
      }
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      createField();
    };

    const applyPointer = (dt) => {
      if (!interactive || !pointer.inside || dt <= 0) return;

      const dx = pointer.x - pointer.lastX;
      const dy = pointer.y - pointer.lastY;

      pointer.lastX = pointer.x;
      pointer.lastY = pointer.y;

      const distance = Math.hypot(dx, dy);
      if (distance < 0.5) return;

      const speed = Math.min(distance / dt, 2200);
      const vx = (dx / distance) * speed;
      const vy = (dy / distance) * speed;

      const startX = pointer.x - dx;
      const startY = pointer.y - dy;

      const { cols, rows, originX, originY } = field;

      const i0 = Math.max(
        0,
        Math.floor((Math.min(startX, pointer.x) - POINTER_RADIUS - originX) / spacing)
      );

      const i1 = Math.min(
        cols - 1,
        Math.ceil((Math.max(startX, pointer.x) + POINTER_RADIUS - originX) / spacing)
      );

      const j0 = Math.max(
        0,
        Math.floor((Math.min(startY, pointer.y) - POINTER_RADIUS - originY) / spacing)
      );

      const j1 = Math.min(
        rows - 1,
        Math.ceil((Math.max(startY, pointer.y) + POINTER_RADIUS - originY) / spacing)
      );

      const segmentLengthSq = dx * dx + dy * dy;

      for (let j = j0; j <= j1; j++) {
        for (let i = i0; i <= i1; i++) {
          const k = j * cols + i;

          const px = originX + i * spacing;
          const py = originY + j * spacing;

          const t = Math.max(
            0,
            Math.min(
              1,
              ((px - startX) * dx + (py - startY) * dy) /
                segmentLengthSq
            )
          );

          const awayX = px - startX - dx * t;
          const awayY = py - startY - dy * t;

          const dist = Math.hypot(awayX, awayY);

          if (dist >= POINTER_RADIUS) continue;

          const falloff = 1 - dist / POINTER_RADIUS;
          const influence = falloff * falloff * Math.min(1, POINTER_GAIN * dt);

          const sideForce = dist > 0 ? (speed * 0.32) / dist : 0;

          field.vx[k] +=
            (vx + awayX * sideForce - field.vx[k]) * influence;

          field.vy[k] +=
            (vy + awayY * sideForce - field.vy[k]) * influence;
        }
      }
    };

    const applyShocks = () => {
      const { cols, rows, originX, originY } = field;

      for (const shock of shocks) {
        const reach = shock.age * SHOCK_SPEED;
        const fade = Math.max(0, 1 - shock.age / 1.5);
        const force = SHOCK_FORCE * fade * fade;

        const outer = reach + SHOCK_WIDTH;
        const inner = Math.max(0, reach - SHOCK_WIDTH);

        const i0 = Math.max(
          0,
          Math.floor((shock.x - outer - originX) / spacing)
        );

        const i1 = Math.min(
          cols - 1,
          Math.ceil((shock.x + outer - originX) / spacing)
        );

        const j0 = Math.max(
          0,
          Math.floor((shock.y - outer - originY) / spacing)
        );

        const j1 = Math.min(
          rows - 1,
          Math.ceil((shock.y + outer - originY) / spacing)
        );

        for (let j = j0; j <= j1; j++) {
          for (let i = i0; i <= i1; i++) {
            const k = j * cols + i;

            const dx = originX + i * spacing - shock.x;
            const dy = originY + j * spacing - shock.y;

            const dist = Math.hypot(dx, dy);

            if (dist < inner || dist > outer || dist === 0) continue;

            const band = 1 - Math.abs(dist - reach) / SHOCK_WIDTH;

            field.ax[k] += (dx / dist) * force * band;
            field.ay[k] += (dy / dist) * force * band;
          }
        }
      }
    };

    const getNeighbourSum = (values, i, j) => {
      const { cols, rows } = field;
      const k = j * cols + i;

      let sum = 0;

      if (i > 0) sum += values[k - 1];
      if (i < cols - 1) sum += values[k + 1];
      if (j > 0) sum += values[k - cols];
      if (j < rows - 1) sum += values[k + cols];

      return sum;
    };

    const physics = () => {
      const { cols, rows, ox, oy, vx, vy, ax, ay } = field;

      ax.fill(0);
      ay.fill(0);

      applyShocks();

      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i;

          const neighboursX = getNeighbourSum(ox, i, j);
          const neighboursY = getNeighbourSum(oy, i, j);

          ax[k] =
            -ANCHOR * ox[k] +
            COUPLING * (neighboursX - 4 * ox[k]) -
            DAMPING * vx[k];

          ay[k] =
            -ANCHOR * oy[k] +
            COUPLING * (neighboursY - 4 * oy[k]) -
            DAMPING * vy[k];
        }
      }

      for (let k = 0; k < ox.length; k++) {
        vx[k] += ax[k] * STEP;
        vy[k] += ay[k] * STEP;

        ox[k] += vx[k] * STEP;
        oy[k] += vy[k] * STEP;
      }
    };

    const getCompression = (i, j) => {
      const { cols, rows, ox, oy } = field;
      const k = j * cols + i;

      const left = i > 0 ? ox[k - 1] : 0;
      const right = i < cols - 1 ? ox[k + 1] : 0;
      const up = j > 0 ? oy[k - cols] : 0;
      const down = j < rows - 1 ? oy[k + cols] : 0;

      return -(right - left + down - up) / (2 * spacing);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const {
        cols,
        rows,
        originX,
        originY,
        ox,
        oy,
        tone,
      } = field;

      const paths = Array.from({ length: 12 }, () => new Path2D());
      const maxRadius = spacing * 0.39;

      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i;

          const compression = getCompression(i, j);

          let amount = 0.16 + tone[k] * 0.48;
          amount *= 1 + 3.5 * compression;

          const bucket = Math.round(
            Math.max(0, Math.min(1, amount)) * 11
          );

          if (bucket === 0) continue;

          const radius = (maxRadius * bucket) / 11;

          const x = originX + i * spacing + ox[k];
          const y = originY + j * spacing + oy[k];

          const path = paths[bucket];

          path.moveTo(x + radius, y);
          path.arc(x, y, radius, 0, Math.PI * 2);
        }
      }

      for (let b = 1; b < paths.length; b++) {
        const alpha = 0.12 + (b / 11) * 0.42;

        ctx.globalAlpha = alpha;

        ctx.fillStyle =
          b > 6 ? "#8C52FF" : "#F2E9DF";

        ctx.fill(paths[b]);
      }

      ctx.globalAlpha = 1;
    };

    const frame = (now) => {
      const dt = lastTime
        ? Math.min((now - lastTime) / 1000, 0.05)
        : 0;

      lastTime = now;
      time += dt;

      applyPointer(dt);

      accumulator = Math.min(accumulator + dt, STEP * 8);

      while (accumulator >= STEP) {
        accumulator -= STEP;

        shocks.forEach((shock) => {
          shock.age += STEP;
        });

        while (shocks.length && shocks[0].age > 1.5) {
          shocks.shift();
        }

        physics();
      }

      draw();

      animationId = requestAnimationFrame(frame);
    };

    const onPointerMove = (event) => {
      if (!pointer.inside) {
        pointer.lastX = event.clientX;
        pointer.lastY = event.clientY;
        pointer.inside = true;
      }

      pointer.x = event.clientX;
      pointer.y = event.clientY;
    };

    const onPointerLeave = () => {
      pointer.inside = false;
    };

    const onPointerDown = (event) => {
      if (
        event.button !== 0 ||
        event.target.closest(
          "a, button, input, textarea, select, label"
        )
      ) {
        return;
      }

      shocks.push({
        x: event.clientX,
        y: event.clientY,
        age: 0,
      });

      if (shocks.length > 3) shocks.shift();
    };

    resize();

    window.addEventListener("resize", resize);

    if (interactive) {
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerleave", onPointerLeave);
      window.addEventListener("pointerdown", onPointerDown);
    }

    animationId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(animationId);

      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [spacing, interactive]);

  return (
    <div className="dot-field-background" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}

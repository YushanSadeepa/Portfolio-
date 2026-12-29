import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rand = (min, max) => min + Math.random() * (max - min);

function hexToRgba(hex, alpha) {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

/* ------------------------------------------------------------------ */
/* EFFECT IMPLEMENTATIONS                                             */
/* ------------------------------------------------------------------ */

function createEffectRenderer(theme) {
  const palette = theme.palette?.length ? theme.palette : ["#A78BFA", "#22D3EE", "#F8FAFC"];
  let width = 1280;
  let height = 720;
  let items = [];
  let extra = [];
  let timer = 0;

  const density = (divisor, min, max) =>
    Math.min(max, Math.max(min, Math.round((width * height) / divisor)));

  switch (theme.effect) {
    /* -------------------- CHRISTMAS SNOWFALL & LIGHTS -------------------- */
    case "snow": {
      const lightColors = ["#F87171", "#34D399", "#FBBF24", "#FEF3C7"];
      const drawSnowflakeCrystal = (ctx, x, y, r, angle, alpha) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.strokeStyle = `rgba(240,249,255,${alpha})`;
        ctx.lineWidth = 0.9;
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -r);
          ctx.stroke();
          ctx.rotate(Math.PI / 3);
        }
        ctx.restore();
      };

      return {
        init(w, h) {
          width = w;
          height = h;
          items = Array.from({ length: density(13500, 42, 105) }, (_, idx) => ({
            x: rand(0, w),
            y: rand(0, h),
            r: idx % 9 === 0 ? rand(3.8, 5.8) : rand(1.0, 3.0),
            crystal: idx % 9 === 0,
            vy: rand(0.45, 1.35),
            sway: rand(0, Math.PI * 2),
            swaySpeed: rand(0.012, 0.028),
            angle: rand(0, Math.PI * 2),
            spin: rand(-0.01, 0.01),
            alpha: rand(0.32, 0.78),
          }));

          // Delicate string of twinkling fairy lights near the top edge
          const lightSpacing = w < 640 ? 48 : 64;
          const lightCount = Math.ceil(w / lightSpacing) + 1;
          extra = Array.from({ length: lightCount }, (_, idx) => ({
            x: idx * lightSpacing,
            y: 66 + Math.sin(idx * 0.7) * 6,
            phase: rand(0, Math.PI * 2),
            speed: rand(0.025, 0.055),
            color: lightColors[idx % lightColors.length],
          }));
        },
        draw(ctx, dt, staticFrame) {
          ctx.clearRect(0, 0, width, height);

          // Soft string wire + twinkling Christmas bulbs
          if (extra.length > 1) {
            ctx.beginPath();
            ctx.moveTo(extra[0].x, extra[0].y);
            for (let i = 1; i < extra.length; i++) {
              ctx.lineTo(extra[i].x, extra[i].y);
            }
            ctx.strokeStyle = "rgba(161,161,170,0.12)";
            ctx.lineWidth = 1;
            ctx.stroke();

            for (const bulb of extra) {
              if (!staticFrame) bulb.phase += bulb.speed * dt;
              const twinkle = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(bulb.phase));
              const glow = ctx.createRadialGradient(bulb.x, bulb.y, 0, bulb.x, bulb.y, 16);
              glow.addColorStop(0, hexToRgba(bulb.color, 0.38 * twinkle));
              glow.addColorStop(1, hexToRgba(bulb.color, 0));
              ctx.beginPath();
              ctx.arc(bulb.x, bulb.y, 16, 0, Math.PI * 2);
              ctx.fillStyle = glow;
              ctx.fill();

              ctx.beginPath();
              ctx.arc(bulb.x, bulb.y, 2.4, 0, Math.PI * 2);
              ctx.fillStyle = hexToRgba(bulb.color, 0.75 * twinkle);
              ctx.fill();
            }
          }

          // Multi-layer falling snow
          for (const f of items) {
            if (!staticFrame) {
              f.y += f.vy * dt;
              f.sway += f.swaySpeed * dt;
              f.x += Math.sin(f.sway) * 0.42 * dt;
              f.angle += f.spin * dt;
              if (f.y > height + 16) {
                f.y = -16;
                f.x = rand(0, width);
              }
              if (f.x < -16) f.x = width + 16;
              if (f.x > width + 16) f.x = -16;
            }
            if (f.crystal) {
              drawSnowflakeCrystal(ctx, f.x, f.y, f.r, f.angle, f.alpha * 0.7);
            } else {
              ctx.beginPath();
              ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(240,249,255,${f.alpha * 0.72})`;
              ctx.fill();
            }
          }
        },
      };
    }

    /* -------------------- NEW YEAR FIREWORKS -------------------- */
    case "fireworks": {
      const spawnBurst = () => {
        const cx = rand(width * 0.14, width * 0.86);
        const cy = rand(height * 0.12, height * 0.48);
        const color = pick(palette);
        const count = Math.floor(rand(22, 34));
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + rand(-0.12, 0.12);
          const speed = rand(1.1, 3.1);
          items.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: rand(0.65, 0.9),
            decay: rand(0.008, 0.015),
            r: rand(1.2, 2.2),
            color,
          });
        }
      };

      return {
        init(w, h) {
          width = w;
          height = h;
          items = [];
          extra = Array.from({ length: density(42000, 14, 34) }, () => ({
            x: rand(0, w),
            y: rand(0, h),
            r: rand(0.7, 1.5),
            vy: rand(0.12, 0.32),
            twinkle: rand(0, Math.PI * 2),
            color: pick(palette),
          }));
          timer = 20;
          spawnBurst();
        },
        draw(ctx, dt, staticFrame) {
          ctx.clearRect(0, 0, width, height);

          // Soft falling gold/confetti sparkles
          for (const s of extra) {
            if (!staticFrame) {
              s.y += s.vy * dt;
              s.twinkle += 0.04 * dt;
              if (s.y > height + 10) {
                s.y = -10;
                s.x = rand(0, width);
              }
            }
            const a = 0.25 + 0.25 * Math.sin(s.twinkle);
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fillStyle = hexToRgba(s.color, a);
            ctx.fill();
          }

          if (!staticFrame) {
            timer -= dt;
            if (timer <= 0) {
              spawnBurst();
              timer = rand(65, 130);
            }
          }

          for (let i = items.length - 1; i >= 0; i--) {
            const p = items[i];
            if (!staticFrame) {
              p.x += p.vx * dt;
              p.y += p.vy * dt;
              p.vy += 0.025 * dt;
              p.vx *= Math.pow(0.985, dt);
              p.alpha -= p.decay * dt;
            }
            if (p.alpha <= 0.02) {
              items.splice(i, 1);
              continue;
            }
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = hexToRgba(p.color, p.alpha * 0.6);
            ctx.fill();

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * 2.4, 0, Math.PI * 2);
            ctx.fillStyle = hexToRgba(p.color, p.alpha * 0.12);
            ctx.fill();
          }
        },
      };
    }

    /* -------------------- AVURUDU WARM SPARKS -------------------- */
    case "sparks":
      return {
        init(w, h) {
          width = w;
          height = h;
          items = Array.from({ length: density(24000, 26, 62) }, () => ({
            x: rand(0, w),
            y: rand(0, h),
            vy: rand(0.28, 0.85),
            sway: rand(0, Math.PI * 2),
            swaySpeed: rand(0.012, 0.03),
            r: rand(1.1, 2.8),
            alpha: rand(0.28, 0.72),
            color: pick(palette),
          }));
        },
        draw(ctx, dt, staticFrame) {
          ctx.clearRect(0, 0, width, height);
          for (const p of items) {
            if (!staticFrame) {
              p.y -= p.vy * dt;
              p.sway += p.swaySpeed * dt;
              p.x += Math.sin(p.sway) * 0.35 * dt;
              if (p.y < -16) {
                p.y = height + 16;
                p.x = rand(0, width);
              }
            }
            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4.5);
            grad.addColorStop(0, hexToRgba(p.color, p.alpha * 0.75));
            grad.addColorStop(0.4, hexToRgba(p.color, p.alpha * 0.22));
            grad.addColorStop(1, hexToRgba(p.color, 0));
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * 4.5, 0, Math.PI * 2);
            ctx.fillStyle = grad;
            ctx.fill();
          }
        },
      };

    /* -------------------- VESAK LANTERNS -------------------- */
    case "lanterns":
      return {
        init(w, h) {
          width = w;
          height = h;
          items = Array.from({ length: density(52000, 10, 22) }, () => ({
            x: rand(0, w),
            y: rand(0, h),
            size: rand(10, 20),
            vy: rand(0.18, 0.42),
            sway: rand(0, Math.PI * 2),
            alpha: rand(0.28, 0.55),
            color: pick(palette),
          }));
        },
        draw(ctx, dt, staticFrame) {
          ctx.clearRect(0, 0, width, height);
          for (const l of items) {
            if (!staticFrame) {
              l.y -= l.vy * dt;
              l.sway += 0.014 * dt;
              l.x += Math.sin(l.sway) * 0.28 * dt;
              if (l.y < -l.size * 3) {
                l.y = height + l.size * 2;
                l.x = rand(0, width);
              }
            }
            // Outer warm aura
            const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.size * 2.2);
            g.addColorStop(0, hexToRgba(l.color, l.alpha * 0.45));
            g.addColorStop(1, hexToRgba(l.color, 0));
            ctx.beginPath();
            ctx.arc(l.x, l.y, l.size * 2.2, 0, Math.PI * 2);
            ctx.fillStyle = g;
            ctx.fill();

            // Diamond/octagonal lantern body
            ctx.save();
            ctx.translate(l.x, l.y);
            ctx.beginPath();
            ctx.moveTo(0, -l.size);
            ctx.lineTo(l.size * 0.72, 0);
            ctx.lineTo(0, l.size);
            ctx.lineTo(-l.size * 0.72, 0);
            ctx.closePath();
            ctx.fillStyle = hexToRgba(l.color, l.alpha * 0.45);
            ctx.fill();
            ctx.strokeStyle = hexToRgba("#F8FAFC", l.alpha * 0.35);
            ctx.lineWidth = 0.8;
            ctx.stroke();

            // Subtle hanging tassel
            ctx.beginPath();
            ctx.moveTo(0, l.size);
            ctx.lineTo(0, l.size * 1.65);
            ctx.strokeStyle = hexToRgba(l.color, l.alpha * 0.45);
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.restore();
          }
        },
      };

    /* -------------------- POSON FULL MOON GLOW -------------------- */
    case "moon-glow":
      return {
        init(w, h) {
          width = w;
          height = h;
          items = Array.from({ length: density(26000, 24, 52) }, () => ({
            x: rand(0, w),
            y: rand(0, h),
            r: rand(0.9, 2.2),
            vy: rand(0.08, 0.22),
            phase: rand(0, Math.PI * 2),
            color: pick(palette),
          }));
        },
        draw(ctx, dt, staticFrame) {
          ctx.clearRect(0, 0, width, height);

          // Serene full moon halo in upper right
          const mx = width * 0.82;
          const my = height * 0.22;
          const halo = ctx.createRadialGradient(mx, my, 18, mx, my, Math.min(width, height) * 0.34);
          halo.addColorStop(0, "rgba(248,250,252,0.18)");
          halo.addColorStop(0.28, "rgba(186,230,253,0.08)");
          halo.addColorStop(1, "rgba(186,230,253,0)");
          ctx.beginPath();
          ctx.arc(mx, my, Math.min(width, height) * 0.34, 0, Math.PI * 2);
          ctx.fillStyle = halo;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(mx, my, 38, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(248,250,252,0.11)";
          ctx.fill();

          for (const p of items) {
            if (!staticFrame) {
              p.y -= p.vy * dt;
              p.phase += 0.025 * dt;
              if (p.y < -10) {
                p.y = height + 10;
                p.x = rand(0, width);
              }
            }
            const a = 0.22 + 0.22 * Math.sin(p.phase);
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = hexToRgba(p.color, a);
            ctx.fill();
          }
        },
      };

    /* -------------------- EARTH DAY LEAVES -------------------- */
    case "leaves":
      return {
        init(w, h) {
          width = w;
          height = h;
          items = Array.from({ length: density(34000, 18, 40) }, () => ({
            x: rand(0, w),
            y: rand(0, h),
            vy: rand(0.32, 0.72),
            sway: rand(0, Math.PI * 2),
            angle: rand(0, Math.PI * 2),
            spin: rand(-0.015, 0.015),
            size: rand(5, 10),
            alpha: rand(0.2, 0.45),
            color: pick(palette),
          }));
        },
        draw(ctx, dt, staticFrame) {
          ctx.clearRect(0, 0, width, height);
          for (const l of items) {
            if (!staticFrame) {
              l.y += l.vy * dt;
              l.sway += 0.018 * dt;
              l.x += Math.sin(l.sway) * 0.45 * dt;
              l.angle += l.spin * dt;
              if (l.y > height + 20) {
                l.y = -20;
                l.x = rand(0, width);
              }
            }
            ctx.save();
            ctx.translate(l.x, l.y);
            ctx.rotate(l.angle);
            ctx.beginPath();
            ctx.ellipse(0, 0, l.size, l.size * 0.44, 0, 0, Math.PI * 2);
            ctx.fillStyle = hexToRgba(l.color, l.alpha);
            ctx.fill();
            ctx.restore();
          }
        },
      };

    /* -------------------- HACKTOBERFEST CODE GLYPHS -------------------- */
    case "code-matrix": {
      const glyphs = ["</>", "{ }", "PR", "git", "01", "=>", "++", "//"];
      return {
        init(w, h) {
          width = w;
          height = h;
          items = Array.from({ length: density(38000, 18, 38) }, () => ({
            x: rand(0, w),
            y: rand(0, h),
            vy: rand(0.18, 0.48),
            text: pick(glyphs),
            size: Math.round(rand(11, 15)),
            alpha: rand(0.16, 0.34),
            color: pick(palette),
          }));
        },
        draw(ctx, dt, staticFrame) {
          ctx.clearRect(0, 0, width, height);
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          for (const g of items) {
            if (!staticFrame) {
              g.y -= g.vy * dt;
              if (g.y < -20) {
                g.y = height + 20;
                g.x = rand(0, width);
              }
            }
            ctx.font = `500 ${g.size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
            ctx.fillStyle = hexToRgba(g.color, g.alpha);
            ctx.fillText(g.text, g.x, g.y);
          }
        },
      };
    }

    /* -------------------- TELECOM SIGNAL WAVES -------------------- */
    case "signals":
      return {
        init(w, h) {
          width = w;
          height = h;
          items = Array.from({ length: 4 }, (_, idx) => ({
            x: rand(w * 0.15, w * 0.85),
            y: rand(h * 0.2, h * 0.8),
            r: idx * 75,
            maxR: Math.max(w, h) * 0.28,
            speed: rand(0.55, 0.9),
            color: pick(palette),
          }));
          extra = Array.from({ length: density(28000, 20, 44) }, () => ({
            x: rand(0, w),
            y: rand(0, h),
            vx: rand(-0.22, 0.22),
            vy: rand(-0.22, 0.22),
            r: rand(1.2, 2.1),
            color: pick(palette),
          }));
        },
        draw(ctx, dt, staticFrame) {
          ctx.clearRect(0, 0, width, height);

          for (const wave of items) {
            if (!staticFrame) {
              wave.r += wave.speed * dt;
              if (wave.r > wave.maxR) {
                wave.r = 6;
                wave.x = rand(width * 0.15, width * 0.85);
                wave.y = rand(height * 0.2, height * 0.8);
              }
            }
            const a = (1 - wave.r / wave.maxR) * 0.24;
            ctx.beginPath();
            ctx.arc(wave.x, wave.y, wave.r, 0, Math.PI * 2);
            ctx.strokeStyle = hexToRgba(wave.color, a);
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }

          for (let i = 0; i < extra.length; i++) {
            const p = extra[i];
            if (!staticFrame) {
              p.x += p.vx * dt;
              p.y += p.vy * dt;
              if (p.x < 0 || p.x > width) p.vx *= -1;
              if (p.y < 0 || p.y > height) p.vy *= -1;
            }
            for (let j = i + 1; j < extra.length; j++) {
              const q = extra[j];
              const dx = p.x - q.x;
              const dy = p.y - q.y;
              const distSq = dx * dx + dy * dy;
              if (distSq < 130 * 130) {
                const a = (1 - Math.sqrt(distSq) / 130) * 0.22;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(q.x, q.y);
                ctx.strokeStyle = `rgba(34,211,238,${a})`;
                ctx.lineWidth = 0.8;
                ctx.stroke();
              }
            }
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = hexToRgba(p.color, 0.5);
            ctx.fill();
          }
        },
      };

    /* -------------------- PHOTOGRAPHY BOKEH -------------------- */
    case "bokeh":
      return {
        init(w, h) {
          width = w;
          height = h;
          items = Array.from({ length: density(45000, 14, 28) }, () => ({
            x: rand(0, w),
            y: rand(0, h),
            r: rand(18, 56),
            vx: rand(-0.14, 0.14),
            vy: rand(-0.12, 0.12),
            alpha: rand(0.05, 0.13),
            color: pick(palette),
          }));
        },
        draw(ctx, dt, staticFrame) {
          ctx.clearRect(0, 0, width, height);
          for (const b of items) {
            if (!staticFrame) {
              b.x += b.vx * dt;
              b.y += b.vy * dt;
              if (b.x < -b.r) b.x = width + b.r;
              if (b.x > width + b.r) b.x = -b.r;
              if (b.y < -b.r) b.y = height + b.r;
              if (b.y > height + b.r) b.y = -b.r;
            }
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            ctx.fillStyle = hexToRgba(b.color, b.alpha);
            ctx.fill();
            ctx.strokeStyle = hexToRgba(b.color, b.alpha * 1.4);
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        },
      };

    /* -------------------- DESIGN DAY GEOMETRY -------------------- */
    case "geometry": {
      const shapes = ["circle", "triangle", "square", "cross"];
      return {
        init(w, h) {
          width = w;
          height = h;
          items = Array.from({ length: density(44000, 14, 28) }, () => ({
            x: rand(0, w),
            y: rand(0, h),
            vx: rand(-0.16, 0.16),
            vy: rand(-0.16, 0.16),
            size: rand(10, 22),
            angle: rand(0, Math.PI * 2),
            spin: rand(-0.008, 0.008),
            shape: pick(shapes),
            alpha: rand(0.18, 0.36),
            color: pick(palette),
          }));
        },
        draw(ctx, dt, staticFrame) {
          ctx.clearRect(0, 0, width, height);
          for (const s of items) {
            if (!staticFrame) {
              s.x += s.vx * dt;
              s.y += s.vy * dt;
              s.angle += s.spin * dt;
              if (s.x < -30) s.x = width + 30;
              if (s.x > width + 30) s.x = -30;
              if (s.y < -30) s.y = height + 30;
              if (s.y > height + 30) s.y = -30;
            }
            ctx.save();
            ctx.translate(s.x, s.y);
            ctx.rotate(s.angle);
            ctx.strokeStyle = hexToRgba(s.color, s.alpha);
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            if (s.shape === "circle") {
              ctx.arc(0, 0, s.size * 0.65, 0, Math.PI * 2);
            } else if (s.shape === "square") {
              ctx.rect(-s.size * 0.55, -s.size * 0.55, s.size * 1.1, s.size * 1.1);
            } else if (s.shape === "triangle") {
              ctx.moveTo(0, -s.size * 0.7);
              ctx.lineTo(s.size * 0.68, s.size * 0.55);
              ctx.lineTo(-s.size * 0.68, s.size * 0.55);
              ctx.closePath();
            } else {
              ctx.moveTo(-s.size * 0.55, 0);
              ctx.lineTo(s.size * 0.55, 0);
              ctx.moveTo(0, -s.size * 0.55);
              ctx.lineTo(0, s.size * 0.55);
            }
            ctx.stroke();
            ctx.restore();
          }
        },
      };
    }

    /* -------------------- EQUINOX BALANCED ORBITS -------------------- */
    case "equinox":
      return {
        init(w, h) {
          width = w;
          height = h;
          items = Array.from({ length: density(26000, 26, 56) }, (_, idx) => ({
            angle: rand(0, Math.PI * 2),
            radius: rand(Math.min(w, h) * 0.14, Math.min(w, h) * 0.52),
            speed: rand(0.0012, 0.0032) * (idx % 2 === 0 ? 1 : -1),
            r: rand(1.1, 2.3),
            alpha: rand(0.24, 0.55),
            color: palette[idx % palette.length],
          }));
        },
        draw(ctx, dt, staticFrame) {
          ctx.clearRect(0, 0, width, height);
          const cx = width * 0.5;
          const cy = height * 0.5;

          // Subtle horizon balance line
          const lineGrad = ctx.createLinearGradient(0, cy, width, cy);
          lineGrad.addColorStop(0, "rgba(255,255,255,0)");
          lineGrad.addColorStop(0.5, hexToRgba(palette[0], 0.18));
          lineGrad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.beginPath();
          ctx.moveTo(0, cy);
          ctx.lineTo(width, cy);
          ctx.strokeStyle = lineGrad;
          ctx.lineWidth = 1;
          ctx.stroke();

          for (const p of items) {
            if (!staticFrame) p.angle += p.speed * dt;
            const x = cx + Math.cos(p.angle) * p.radius * 1.25;
            const y = cy + Math.sin(p.angle) * p.radius * 0.72;
            ctx.beginPath();
            ctx.arc(x, y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = hexToRgba(p.color, p.alpha);
            ctx.fill();
          }
        },
      };

    /* -------------------- JUNE SOLSTICE SUN RAYS -------------------- */
    case "sun-rays":
      return {
        init(w, h) {
          width = w;
          height = h;
          items = Array.from({ length: density(26000, 22, 48) }, () => ({
            x: rand(0, w),
            y: rand(0, h),
            vx: rand(0.08, 0.24),
            vy: rand(0.1, 0.28),
            r: rand(1.1, 2.6),
            phase: rand(0, Math.PI * 2),
            color: pick(palette),
          }));
          timer = 0;
        },
        draw(ctx, dt, staticFrame) {
          ctx.clearRect(0, 0, width, height);
          if (!staticFrame) timer += 0.006 * dt;

          // Diagonal soft sunbeams from top-left
          for (let i = 0; i < 4; i++) {
            const x = width * (0.08 + i * 0.18) + Math.sin(timer + i) * 28;
            const beam = ctx.createLinearGradient(x, 0, x + 260, height * 0.85);
            beam.addColorStop(0, "rgba(253,224,71,0.085)");
            beam.addColorStop(0.55, "rgba(251,191,36,0.03)");
            beam.addColorStop(1, "rgba(251,191,36,0)");
            ctx.beginPath();
            ctx.moveTo(x - 45, 0);
            ctx.lineTo(x + 95, 0);
            ctx.lineTo(x + 360, height * 0.9);
            ctx.lineTo(x + 170, height * 0.9);
            ctx.closePath();
            ctx.fillStyle = beam;
            ctx.fill();
          }

          for (const p of items) {
            if (!staticFrame) {
              p.x += p.vx * dt;
              p.y += p.vy * dt;
              p.phase += 0.025 * dt;
              if (p.x > width + 10) p.x = -10;
              if (p.y > height + 10) p.y = -10;
            }
            const a = 0.2 + 0.25 * Math.sin(p.phase);
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = hexToRgba(p.color, a);
            ctx.fill();
          }
        },
      };

    /* -------------------- DECEMBER SOLSTICE FROST -------------------- */
    case "frost":
      return {
        init(w, h) {
          width = w;
          height = h;
          items = Array.from({ length: density(19000, 32, 76) }, () => ({
            x: rand(0, w),
            y: rand(0, h),
            vy: rand(0.28, 0.78),
            sway: rand(0, Math.PI * 2),
            r: rand(0.8, 2.3),
            alpha: rand(0.22, 0.6),
            color: pick(palette),
          }));
        },
        draw(ctx, dt, staticFrame) {
          ctx.clearRect(0, 0, width, height);
          for (const f of items) {
            if (!staticFrame) {
              f.y += f.vy * dt;
              f.sway += 0.015 * dt;
              f.x += Math.sin(f.sway) * 0.28 * dt;
              if (f.y > height + 10) {
                f.y = -10;
                f.x = rand(0, width);
              }
            }
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fillStyle = hexToRgba(f.color, f.alpha);
            ctx.fill();
          }
        },
      };

    /* -------------------- PERSEIDS & GEMINIDS METEORS -------------------- */
    case "meteors": {
      const spawnMeteor = () => {
        const speed = rand(6.5, 11);
        const angle = rand(Math.PI * 0.16, Math.PI * 0.26);
        extra.push({
          x: rand(-width * 0.1, width * 0.85),
          y: rand(-40, height * 0.35),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          len: rand(70, 140),
          alpha: rand(0.6, 0.9),
          decay: rand(0.012, 0.022),
          color: pick(palette),
        });
      };

      return {
        init(w, h) {
          width = w;
          height = h;
          items = Array.from({ length: density(17000, 38, 86) }, () => ({
            x: rand(0, w),
            y: rand(0, h),
            r: rand(0.6, 1.5),
            phase: rand(0, Math.PI * 2),
            speed: rand(0.015, 0.04),
            color: pick(palette),
          }));
          extra = [];
          timer = 24;
          spawnMeteor();
        },
        draw(ctx, dt, staticFrame) {
          ctx.clearRect(0, 0, width, height);

          // Twinkling starfield
          for (const s of items) {
            if (!staticFrame) s.phase += s.speed * dt;
            const a = 0.2 + 0.35 * (0.5 + 0.5 * Math.sin(s.phase));
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fillStyle = hexToRgba(s.color, a);
            ctx.fill();
          }

          if (!staticFrame) {
            timer -= dt;
            if (timer <= 0) {
              spawnMeteor();
              timer = rand(50, 115);
            }
          }

          for (let i = extra.length - 1; i >= 0; i--) {
            const m = extra[i];
            if (!staticFrame) {
              m.x += m.vx * dt;
              m.y += m.vy * dt;
              m.alpha -= m.decay * dt;
            }
            if (m.alpha <= 0.02 || m.x > width + 200 || m.y > height + 200) {
              extra.splice(i, 1);
              continue;
            }
            const norm = Math.hypot(m.vx, m.vy) || 1;
            const tx = m.x - (m.vx / norm) * m.len;
            const ty = m.y - (m.vy / norm) * m.len;
            const grad = ctx.createLinearGradient(m.x, m.y, tx, ty);
            grad.addColorStop(0, hexToRgba(m.color, m.alpha * 0.85));
            grad.addColorStop(1, hexToRgba(m.color, 0));
            ctx.beginPath();
            ctx.moveTo(m.x, m.y);
            ctx.lineTo(tx, ty);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.6;
            ctx.lineCap = "round";
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(m.x, m.y, 1.8, 0, Math.PI * 2);
            ctx.fillStyle = hexToRgba("#FFFFFF", m.alpha * 0.9);
            ctx.fill();
          }
        },
      };
    }

    default:
      return {
        init() {},
        draw(ctx) {
          ctx.clearRect(0, 0, width, height);
        },
      };
  }
}

/* ------------------------------------------------------------------ */
/* COMPONENT                                                          */
/* ------------------------------------------------------------------ */

export default function SeasonalCanvas({ theme }) {
  const canvasRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const renderer = createEffectRenderer(theme);
    let rafId = null;
    let lastTime = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderer.init(width, height);
    };

    resize();

    if (shouldReduceMotion) {
      renderer.draw(ctx, 1, true);
      window.addEventListener("resize", resize);
      return () => window.removeEventListener("resize", resize);
    }

    let visible = !document.hidden;
    const tick = (now) => {
      if (!visible) return;
      const dt = Math.min((now - lastTime) / 16.6667, 2.5);
      lastTime = now;
      renderer.draw(ctx, dt, false);
      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      visible = !document.hidden;
      if (visible) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [theme, shouldReduceMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 opacity-85"
      aria-hidden="true"
    />
  );
}

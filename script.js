const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const button = document.getElementById("start");
const song = document.getElementById("song");

// الألوان: أزرق وأحمر
const BLUES = ["#008cff", "#1e5aff", "#50beff"];
const REDS = ["#ff1e3c", "#e60028", "#ff506e"];
const WORDS = ["[Love You]", "[LOVE YOU]", "(love you)"];

const glow = document.createElement("canvas");
const gtx = glow.getContext("2d");

let W, H, unit, particles = [], startTime = 0, running = false;

const rand = (a, b) => a + Math.random() * (b - a);
const pick = list => list[Math.floor(Math.random() * list.length)];
const clamp = v => Math.max(0, Math.min(1, v));

// معادلة شكل القلب (بتبدأ من فوق في النص وتلف مع عقارب الساعة)
function heart(t, size) {
  return {
    x: 16 * Math.sin(t) ** 3 * size,
    y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * size
  };
}

function addParticle(t, size, delay) {
  const p = heart(t, size);
  particles.push({
    x: p.x + rand(-0.4, 0.4),
    y: p.y + rand(-0.4, 0.4),
    delay,
    word: pick(WORDS),
    size: rand(0.6, 1),
    color: pick(Math.random() < 0.5 ? BLUES : REDS),
    phase: rand(0, Math.PI * 2)
  });
}

function makeParticles() {
  particles = [];
  // 1) إطار القلب بيترسم
  for (let i = 0; i < 100; i++) addParticle(i / 100 * Math.PI * 2, 1, 0.5 + i * 0.04);
  // 2) القلب بيتملي من جوه
  for (let i = 0; i < 230; i++) addParticle(rand(0, 7), rand(0.3, 1), rand(4.5, 11));
  // 3) القلب بيكبر وينتشر
  for (let i = 0; i < 220; i++) addParticle(rand(0, 7), rand(0.9, 1.3), rand(9, 13));
}

function resize() {
  W = canvas.width = innerWidth;
  H = canvas.height = innerHeight;
  glow.width = Math.ceil(W / 6);
  glow.height = Math.ceil(H / 6);
  unit = Math.min(W / 40, H / 38);
}

function draw(time) {
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);

  const zoom = 1 + clamp((time - 11) / 4) * 0.18;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (const p of particles) {
    const age = time - p.delay;
    if (age < 0) continue;
    ctx.globalAlpha = clamp(age * 2) * (0.75 + 0.25 * Math.sin(time * 5 + p.phase));
    ctx.fillStyle = p.color;
    ctx.font = `bold ${unit * p.size}px Consolas, monospace`;
    const wave = Math.sin(time * 2 + p.phase) * 0.15;
    ctx.fillText(p.word, W / 2 + p.x * unit * zoom, H / 2 + (p.y + wave) * unit * zoom);
  }

  // تأثير التوهج
  gtx.clearRect(0, 0, glow.width, glow.height);
  gtx.drawImage(canvas, 0, 0, glow.width, glow.height);
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = 0.9;
  ctx.drawImage(glow, 0, 0, W, H);
  ctx.globalCompositeOperation = "source-over";

  // كلمة I Love You الكبيرة
  if (time > 11) {
    const alpha = clamp(time - 11);
    const y = H / 2 - unit * 2 - clamp((time - 12) / 3) * unit * 2;
    ctx.font = `bold ${unit * 3.6 * zoom}px Georgia, serif`;
    for (const [color, shift, a] of [["#006eff", -5, 0.6], ["#ff143c", 5, 0.6], ["#fff", 0, 1]]) {
      ctx.globalAlpha = alpha * a;
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 18;
      ctx.fillText("I Love You", W / 2 + shift, y);
    }
    ctx.shadowBlur = 0;
  }

  // اختفاء تدريجي في الآخر
  ctx.globalAlpha = clamp((time - 14.3) / 1.7);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);
}

function loop(now) {
  if (!running) return;
  const time = (now - startTime) / 1000;
  draw(time);
  if (time < 16.5) {
    requestAnimationFrame(loop);
  } else {
    running = false;
    button.textContent = "↻ Replay";
    button.style.display = "block";
  }
}

button.addEventListener("click", () => {
  button.style.display = "none";
  makeParticles();
  song.currentTime = 0;
  song.play().catch(() => {});
  running = true;
  startTime = performance.now();
  requestAnimationFrame(loop);
});

addEventListener("resize", resize);
resize();

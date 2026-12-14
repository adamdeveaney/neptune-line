// The Neptune Line — High-Resolution Pixel Art Space-Train Canvas Renderer
window.NL = window.NL || {};

NL.Renderer = (function () {
  let canvas = null;
  let ctx = null;
  let width = 1280;
  let height = 460;
  let time = 0;
  let railOffset = 0;
  let bgOffset = 0;

  const locoImages = {};
  const stars = [];
  const particles = [];
  const floatTexts = [];
  const whistleRings = [];
  let screenShake = 0;
  let warpFlash = 0;

  function initStars() {
    stars.length = 0;
    for (let i = 0; i < 190; i++) {
      const layer = i < 95 ? 0 : i < 155 ? 1 : 2;
      stars.push({
        x: Math.random() * 1600,
        y: Math.random() * 440,
        size: layer === 0 ? 1 : layer === 1 ? 2 : 3,
        speed: layer === 0 ? 0.14 : layer === 1 ? 0.38 : 0.85,
        phase: Math.random() * Math.PI * 2,
        tint: ['#ffffff', '#cfe8ff', '#ffe8c2', '#a8d8ff', '#ffd2e6'][i % 5]
      });
    }
  }

  function preloadSprites() {
    NL.LOCOMOTIVES.forEach(l => {
      const img = new Image();
      img.src = l.sprite;
      locoImages[l.id] = img;
    });
  }

  function spawnParticle(p) {
    if (particles.length > 260) particles.shift();
    particles.push(p);
  }

  function addFloatText(text, x, y, color) {
    floatTexts.push({ text, x, y, color: color || '#ffe082', life: 1.5, maxLife: 1.5 });
  }

  function triggerWhistle(x, y, color) {
    whistleRings.push({ x, y, r: 8, maxR: 135, color: color || '#ffd97a', life: 1.0 });
    whistleRings.push({ x: x + 6, y: y - 4, r: 4, maxR: 95, color: '#ffffff', life: 0.8 });
  }

  function triggerShake(amount) {
    screenShake = Math.max(screenShake, amount);
  }

  function triggerWarpFlash() {
    warpFlash = 1.0;
  }

  function resize() {
    if (!canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    width = Math.max(640, Math.floor(rect.width));
    height = Math.max(280, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawSkyAndPlanet(theme, run) {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, theme.skyTop);
    grad.addColorStop(0.58, theme.skyMid);
    grad.addColorStop(1, theme.skyBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle pixel nebula horizon bands
    ctx.fillStyle = theme.cloudTint;
    for (let b = 0; b < 3; b++) {
      const by = height * (0.28 + b * 0.19) + Math.sin(time * 0.3 + b) * 6;
      const bw = width * 0.7;
      const bx = ((b * 430 - bgOffset * (0.08 + b * 0.04)) % (width + bw)) - bw * 0.3;
      ctx.beginPath();
      ctx.ellipse(bx + bw * 0.5, by, bw * 0.5, 22 + b * 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Parallax twinkling stars
    const speedFactor = run ? (run.speed / 60) : 0.4;
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.x -= s.speed * (0.35 + speedFactor * 1.6);
      if (s.x < -6) { s.x = width + 6; s.y = Math.random() * (height * 0.82); }
      const tw = 0.55 + 0.45 * Math.sin(time * 2.2 + s.phase);
      ctx.globalAlpha = tw;
      ctx.fillStyle = s.tint;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
    }
    ctx.globalAlpha = 1;

    // Optional Aurora Curtain (Neptune / Uranus / Saturn storm)
    if (theme.aurora || theme.storm) {
      ctx.save();
      for (let i = 0; i < 6; i++) {
        const ax = ((i * 260 - bgOffset * 0.16) % (width + 300)) - 120;
        const aGrad = ctx.createLinearGradient(ax, 10, ax + 80, height * 0.65);
        if (theme.storm) {
          aGrad.addColorStop(0, 'rgba(190,90,255,0)');
          aGrad.addColorStop(0.5, 'rgba(215,120,255,0.16)');
          aGrad.addColorStop(1, 'rgba(80,210,255,0)');
        } else {
          aGrad.addColorStop(0, 'rgba(40,220,255,0)');
          aGrad.addColorStop(0.5, 'rgba(65,245,220,0.16)');
          aGrad.addColorStop(1, 'rgba(30,110,255,0)');
        }
        ctx.fillStyle = aGrad;
        ctx.beginPath();
        ctx.moveTo(ax, 10);
        ctx.quadraticCurveTo(ax + 60 + Math.sin(time + i) * 28, height * 0.35, ax + 18, height * 0.65);
        ctx.lineTo(ax + 120, height * 0.65);
        ctx.quadraticCurveTo(ax + 150 + Math.sin(time + i) * 28, height * 0.35, ax + 95, 10);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Giant looming Jupiter in background when on Io/Europa/Ganymede
    if (theme.jupiterBg) {
      const jx = width * 0.24 - ((bgOffset * 0.02) % 120);
      const jy = height * 0.38;
      const jr = Math.min(width, height) * 0.42;
      ctx.save();
      ctx.beginPath();
      ctx.arc(jx, jy, jr, 0, Math.PI * 2);
      ctx.clip();
      const jg = ctx.createLinearGradient(jx - jr, jy - jr, jx + jr, jy + jr);
      jg.addColorStop(0, '#d6a470');
      jg.addColorStop(0.35, '#9e5d3a');
      jg.addColorStop(0.6, '#e0c094');
      jg.addColorStop(0.85, '#8c4e32');
      jg.addColorStop(1, '#261420');
      ctx.fillStyle = jg;
      ctx.fillRect(jx - jr, jy - jr, jr * 2, jr * 2);
      // Bands + Great Red Spot
      ctx.fillStyle = 'rgba(186,78,52,0.75)';
      ctx.beginPath();
      ctx.ellipse(jx + jr * 0.28, jy + jr * 0.16, jr * 0.22, jr * 0.11, -0.1, 0, Math.PI * 2);
      ctx.fill();
      // Terminator shadow
      const sh = ctx.createRadialGradient(jx - jr * 0.3, jy - jr * 0.3, jr * 0.2, jx, jy, jr * 1.1);
      sh.addColorStop(0, 'rgba(0,0,0,0)');
      sh.addColorStop(0.7, 'rgba(6,8,20,0.45)');
      sh.addColorStop(1, 'rgba(4,6,18,0.88)');
      ctx.fillStyle = sh;
      ctx.fillRect(jx - jr, jy - jr, jr * 2, jr * 2);
      ctx.restore();
    }

    // Main Feature Planet / Moon
    const px = width * 0.74 - ((bgOffset * 0.035) % (width * 0.22));
    const py = height * 0.36;
    const pr = Math.min(theme.planetSize || 200, height * 0.42);

    // Atmospheric halo
    const glow = ctx.createRadialGradient(px, py, pr * 0.78, px, py, pr * 1.48);
    glow.addColorStop(0, theme.planetGlow);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(px, py, pr * 1.48, 0, Math.PI * 2);
    ctx.fill();

    // Back half of rings (Saturn / Uranus)
    if (theme.hasRings) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(theme.tiltedRings ? 1.15 : -0.24);
      ctx.strokeStyle = theme.ringColor || 'rgba(230,205,150,0.5)';
      for (let r = 0; r < 4; r++) {
        ctx.lineWidth = 6 - r;
        ctx.beginPath();
        ctx.ellipse(0, 0, pr * (1.52 + r * 0.14), pr * (0.34 + r * 0.03), 0, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Planet body (crisp banded shading)
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = theme.planetMain;
    ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
    ctx.fillStyle = theme.planetBand;
    for (let k = -3; k <= 3; k++) {
      const bandY = py + k * (pr * 0.24);
      ctx.fillRect(px - pr, Math.round(bandY), pr * 2, Math.max(4, Math.round(pr * 0.09)));
    }
    // Crisp terminator crescent shadow
    const pShade = ctx.createRadialGradient(px - pr * 0.35, py - pr * 0.32, pr * 0.15, px + pr * 0.15, py + pr * 0.15, pr * 1.18);
    pShade.addColorStop(0, 'rgba(255,255,255,0.16)');
    pShade.addColorStop(0.55, 'rgba(0,0,0,0)');
    pShade.addColorStop(0.84, 'rgba(5,8,22,0.58)');
    pShade.addColorStop(1, 'rgba(3,5,16,0.92)');
    ctx.fillStyle = pShade;
    ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
    ctx.restore();

    // Front half of rings
    if (theme.hasRings) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(theme.tiltedRings ? 1.15 : -0.24);
      ctx.strokeStyle = theme.ringColor || 'rgba(230,205,150,0.6)';
      for (let r = 0; r < 4; r++) {
        ctx.lineWidth = 6 - r;
        ctx.beginPath();
        ctx.ellipse(0, 0, pr * (1.52 + r * 0.14), pr * (0.34 + r * 0.03), 0, 0, Math.PI);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Asteroid belt distant silhouettes
    if (theme.asteroids) {
      ctx.fillStyle = '#332f3d';
      for (let a = 0; a < 14; a++) {
        const ax = ((a * 145 - bgOffset * (0.45 + (a % 3) * 0.2)) % (width + 160) + width + 160) % (width + 160) - 80;
        const ay = 40 + (a * 53) % (height * 0.58);
        const ar = 7 + (a % 4) * 5;
        ctx.fillRect(Math.round(ax), Math.round(ay), ar * 1.4, ar);
        ctx.fillStyle = '#4e4859';
        ctx.fillRect(Math.round(ax + 2), Math.round(ay + 2), ar * 0.6, ar * 0.4);
        ctx.fillStyle = '#332f3d';
      }
    }
  }

  function drawMagRailTrack(theme, trackY, run) {
    // Distant parallel rail line (for passing express trains)
    const farY = trackY - 56;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, farY, width, 2);

    // Main Orbital Viaduct Structure
    ctx.fillStyle = '#141a2b';
    ctx.fillRect(0, trackY + 6, width, 26);

    // Scrolling viaduct steel trusses & support pylons
    const spacing = 84;
    const off = ((railOffset % spacing) + spacing) % spacing;
    ctx.fillStyle = '#1e273d';
    ctx.strokeStyle = '#293654';
    ctx.lineWidth = 2;
    for (let x = -off; x < width + spacing; x += spacing) {
      const rx = Math.round(x);
      // Vertical girder
      ctx.fillRect(rx, trackY + 8, 8, height - trackY);
      // Cross-brace truss
      ctx.beginPath();
      ctx.moveTo(rx + 4, trackY + 10);
      ctx.lineTo(rx + spacing, trackY + 30);
      ctx.moveTo(rx + spacing, trackY + 10);
      ctx.lineTo(rx + 4, trackY + 30);
      ctx.stroke();

      // Glowing rail beacon diode every 2nd pylon
      ctx.fillStyle = theme.railColor;
      ctx.fillRect(rx + 2, trackY + 11, 4, 4);
      ctx.fillStyle = '#1e273d';
    }

    // Glowing Energy Mag-Rail Beam
    ctx.fillStyle = '#0e1322';
    ctx.fillRect(0, trackY, width, 8);
    ctx.fillStyle = theme.railColor;
    ctx.fillRect(0, trackY + 1, width, 3);

    // Energy pulse nodes racing along rail
    const pulseStep = 140;
    const pOff = ((railOffset * 1.45) % pulseStep + pulseStep) % pulseStep;
    ctx.fillStyle = '#ffffff';
    for (let x = -pOff; x < width + pulseStep; x += pulseStep) {
      ctx.fillRect(Math.round(x), trackY + 1, 18, 3);
    }

    // Soft underglow on viaduct
    const rg = ctx.createLinearGradient(0, trackY - 6, 0, trackY + 22);
    rg.addColorStop(0, 'rgba(0,0,0,0)');
    rg.addColorStop(0.35, theme.planetGlow);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, trackY - 6, width, 28);
  }

  function drawStationPlatform(theme, trackY, run, stationX) {
    // Cozy retro-futuristic orbital station canopy + brass lanterns
    ctx.save();
    ctx.translate(Math.round(stationX), 0);

    // Back station platform wall & arches
    ctx.fillStyle = '#1b2236';
    ctx.fillRect(-40, trackY - 115, 760, 115);
    ctx.fillStyle = '#28334f';
    ctx.fillRect(-40, trackY - 122, 760, 10);
    ctx.fillStyle = theme.railColor;
    ctx.fillRect(-40, trackY - 113, 760, 3);

    // Arched windows revealing starry glow + warm brass lamps
    for (let i = 0; i < 6; i++) {
      const ax = 18 + i * 120;
      ctx.fillStyle = '#0f1629';
      ctx.fillRect(ax, trackY - 96, 72, 64);
      ctx.strokeStyle = '#c89b52';
      ctx.lineWidth = 2;
      ctx.strokeRect(ax, trackY - 96, 72, 64);

      // Warm hanging lantern
      const lx = ax + 36;
      const ly = trackY - 92;
      const lg = ctx.createRadialGradient(lx, ly + 10, 2, lx, ly + 10, 38);
      lg.addColorStop(0, 'rgba(255,212,120,0.75)');
      lg.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly + 10, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe599';
      ctx.fillRect(lx - 3, ly + 6, 6, 8);
    }

    // Platform deck & station sign board
    const st = NL.STATIONS[run.stationIndex] || NL.STATIONS[0];
    ctx.fillStyle = '#252d42';
    ctx.fillRect(-40, trackY - 10, 760, 14);
    ctx.fillStyle = '#f0b84c';
    ctx.fillRect(-40, trackY - 10, 760, 2);

    // Classic railway name board
    ctx.fillStyle = '#10182b';
    ctx.fillRect(210, trackY - 144, 280, 26);
    ctx.strokeStyle = '#d6a44e';
    ctx.lineWidth = 2;
    ctx.strokeRect(210, trackY - 144, 280, 26);
    ctx.fillStyle = '#ffe8a8';
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(st.name.toUpperCase(), 350, trackY - 126);

    ctx.restore();
  }

  // Draw one high-res pixel-art coupled train car with livery matched to your locomotive + animated lit interiors!
  function drawTrainCar(car, x, trackY, carW, carH, palette, swayY, isCobaltChicken) {
    const def = NL.CAR_TYPES[car.type] || NL.CAR_TYPES.sleeper;
    const topY = Math.round(trackY - carH - 10 + swayY);
    const rx = Math.round(x);

    // Mag-lev bogies underneath
    const bogieColor = isCobaltChicken ? '#2cc8ff' : palette.glow;
    [rx + 18, rx + carW - 38].forEach(bx => {
      ctx.fillStyle = '#1a2030';
      ctx.fillRect(bx, topY + carH, 22, 7);
      ctx.fillStyle = bogieColor;
      ctx.fillRect(bx + 3, topY + carH + 5, 16, 3);
      // Glow underneath bogie
      ctx.fillStyle = isCobaltChicken ? 'rgba(60,230,255,0.35)' : 'rgba(110,220,255,0.22)';
      ctx.fillRect(bx, topY + carH + 7, 22, 4);
    });

    // Roof silhouette variations by car type
    if (car.type === 'observation') {
      // Curved armored glass dome!
      ctx.fillStyle = '#17324d';
      ctx.beginPath();
      ctx.moveTo(rx + 10, topY + 6);
      ctx.quadraticCurveTo(rx + carW * 0.5, topY - 16, rx + carW - 10, topY + 6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = palette.trim;
      ctx.lineWidth = 2;
      ctx.stroke();
      // Glass dome reflection ribs
      ctx.strokeStyle = 'rgba(160,240,255,0.45)';
      ctx.lineWidth = 1;
      for (let r = 1; r <= 3; r++) {
        const gx = rx + (carW * r) / 4;
        ctx.beginPath();
        ctx.moveTo(gx, topY + 5);
        ctx.lineTo(gx, topY - 5);
        ctx.stroke();
      }
    } else if (car.type === 'capacitor') {
      // Glowing plasma coils on roof
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = '#25314a';
        ctx.fillRect(rx + 14 + c * 22, topY - 7, 14, 7);
        ctx.fillStyle = '#4be8ff';
        ctx.fillRect(rx + 16 + c * 22, topY - 5, 10, 3);
      }
    } else if (car.type === 'hydroponics') {
      // Greenhouse ridge roof
      ctx.fillStyle = '#244f3c';
      ctx.fillRect(rx + 12, topY - 7, carW - 24, 7);
      ctx.fillStyle = '#73f0a0';
      ctx.fillRect(rx + 16, topY - 5, carW - 32, 2);
    } else {
      // Standard beveled space-train roof
      ctx.fillStyle = '#1f283b';
      ctx.fillRect(rx + 6, topY - 4, carW - 12, 5);
    }

    // Main Car Hull Body (matching locomotive tier livery!)
    ctx.fillStyle = palette.body;
    ctx.fillRect(rx, topY, carW, carH);

    // Subtle metallic top highlight & lower shadow bevel
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(rx + 2, topY + 1, carW - 4, 3);
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillRect(rx + 2, topY + carH - 8, carW - 4, 8);

    // Livery accent stripe (Cobalt Chicken gets glowing electric-cyan trim!)
    ctx.fillStyle = palette.trim;
    ctx.fillRect(rx, topY + carH - 12, carW, 3);
    if (isCobaltChicken) {
      ctx.fillStyle = '#f5c542';
      ctx.fillRect(rx + 4, topY + 3, carW - 8, 2);
    }

    // Car type colored side badge pip + upgrade level pips
    ctx.fillStyle = def.color;
    ctx.fillRect(rx + 3, topY + carH - 8, 12, 5);
    for (let lv = 0; lv < (car.level || 1); lv++) {
      ctx.fillStyle = '#ffd966';
      ctx.fillRect(rx + carW - 10 - lv * 7, topY + carH - 7, 4, 4);
    }

    // Cutaway Illuminated Windows with Tiny Animated Interior Silhouettes!
    if (car.type === 'cargo') {
      // Armored ribbed freight doors + small status LED
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.fillRect(rx + 14, topY + 10, carW - 28, carH - 24);
      ctx.strokeStyle = palette.trim;
      ctx.lineWidth = 1;
      ctx.strokeRect(rx + 14, topY + 10, carW - 28, carH - 24);
      ctx.fillStyle = '#ffbe4f';
      ctx.fillRect(rx + 20, topY + 14, 10, 4);
      ctx.fillStyle = '#4be8ff';
      ctx.fillRect(rx + carW - 30, topY + 14, 8, 4);
    } else if (car.type === 'workshop') {
      // Welding bay window with animated amber spark flicker
      ctx.fillStyle = '#121c2e';
      ctx.fillRect(rx + 12, topY + 10, carW - 24, 18);
      if (Math.sin(time * 14 + rx) > 0.65) {
        ctx.fillStyle = '#ffdd66';
        ctx.fillRect(rx + 36, topY + 16, 8, 6);
      }
      ctx.fillStyle = '#62d9ff';
      ctx.fillRect(rx + 18, topY + 14, 10, 10);
    } else {
      // Warm cozy illuminated passenger windows
      const winCount = car.type === 'observation' ? 2 : 3;
      const winW = car.type === 'observation' ? Math.floor((carW - 22) / 2) : Math.floor((carW - 26) / 3);
      const winBg =
        car.type === 'bar' ? '#d45d79' :
        car.type === 'hydroponics' ? '#49b872' :
        car.type === 'capacitor' ? '#36b5ff' :
        car.type === 'sleeper' ? '#c99c5d' :
        '#ffca70';

      for (let w = 0; w < winCount; w++) {
        const wx = rx + 9 + w * (winW + 4);
        const wy = topY + 9;
        const wh = 17;
        ctx.fillStyle = winBg;
        ctx.fillRect(wx, wy, winW, wh);
        // Inner warm ceiling glow
        ctx.fillStyle = 'rgba(255,250,220,0.45)';
        ctx.fillRect(wx + 1, wy + 1, winW - 2, 4);

        // Animated tiny realistic-proportioned silhouettes inside!
        const bob = Math.sin(time * 2.3 + w * 1.7 + rx * 0.05) > 0.2 ? 1 : 0;
        ctx.fillStyle = '#241a24';
        if (car.type === 'hydroponics') {
          // Lush green leaves inside
          ctx.fillStyle = '#1b5e35';
          ctx.fillRect(wx + 3, wy + 7, 6, 10);
          ctx.fillRect(wx + winW - 10, wy + 5, 7, 12);
        } else if (car.type === 'sleeper') {
          // Cozy bunk berth & reading silhouette
          ctx.fillRect(wx + 3, wy + 11, winW - 6, 4);
          ctx.fillRect(wx + 5, wy + 7, 4, 4);
        } else {
          // Seated passengers dining / drinking at bar / stargazing
          ctx.fillRect(wx + 4, wy + 5 + bob, 4, 4); // head
          ctx.fillRect(wx + 3, wy + 9 + bob, 6, 8); // torso
          if (winW > 18) {
            ctx.fillRect(wx + winW - 9, wy + 6 + (1 - bob), 4, 4);
            ctx.fillRect(wx + winW - 10, wy + 10 + (1 - bob), 6, 7);
          }
        }
        // Crisp window frame
        ctx.strokeStyle = 'rgba(10,14,24,0.65)';
        ctx.lineWidth = 1;
        ctx.strokeRect(wx, wy, winW, wh);
      }
    }

    // Crisp dark hull outline
    ctx.strokeStyle = '#0b101d';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(rx, topY, carW, carH);

    // Ready-ability shimmer glow along roof!
    if (car.cd <= 0 && !car.hideGlow) {
      ctx.fillStyle = 'rgba(255,245,160,0.45)';
      ctx.fillRect(rx + 8, topY - 2, carW - 16, 2);
    }
  }

  let lastLocoW = 240;

  function drawTrain(run, trackY, locoX) {
    const loco = NL.getLocoById(run.locoId);
    const isCobalt = loco.id === 'cobalt_chicken';
    const img = locoImages[loco.id];
    const moving = run.speed > 4;
    const swayBase = moving ? Math.sin(time * (4 + run.speed * 0.04)) * 1.1 : Math.sin(time * 1.4) * 0.4;

    const locoH = 74;
    const locoW = img && img.complete && img.naturalHeight > 0
      ? Math.round((img.naturalWidth / img.naturalHeight) * locoH)
      : 210;
    lastLocoW = locoW;

    // 1. Draw Coupled Cars behind the locomotive
    const carW = 104;
    const carH = 50;
    const gap = 8;
    const cars = run.cars || [];
    for (let i = 0; i < cars.length; i++) {
      const cx = locoX - (i + 1) * (carW + gap);
      if (cx + carW < -40) continue;
      const carSway = moving ? Math.sin(time * (4 + run.speed * 0.04) - (i + 1) * 0.65) * 1.1 : Math.sin(time * 1.4 - i) * 0.35;

      // Glowing coupler link to the car/loco ahead
      ctx.fillStyle = '#182032';
      ctx.fillRect(Math.round(cx + carW - 2), Math.round(trackY - 26 + carSway), gap + 6, 8);
      ctx.fillStyle = loco.palette.glow;
      ctx.fillRect(Math.round(cx + carW), Math.round(trackY - 23 + carSway), gap + 2, 2);

      drawTrainCar(cars[i], cx, trackY, carW, carH, loco.palette, carSway, isCobalt);
    }

    // 2. Headlight Volumetric Cone!
    const headX = locoX + locoW - 6;
    const headY = trackY - 30 + swayBase;
    const beamLen = 190 + run.speed * 1.4;
    const beamGrad = ctx.createLinearGradient(headX, headY, headX + beamLen, headY);
    beamGrad.addColorStop(0, isCobalt ? 'rgba(95,235,255,0.42)' : 'rgba(255,232,165,0.38)');
    beamGrad.addColorStop(1, 'rgba(255,232,165,0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(headX, headY - 6);
    ctx.lineTo(headX + beamLen, headY - 46);
    ctx.lineTo(headX + beamLen, headY + 34);
    ctx.lineTo(headX, headY + 8);
    ctx.closePath();
    ctx.fill();

    // 3. Draw High-Res Pixel Art Locomotive Sprite!
    const locoY = Math.round(trackY - locoH + 2 + swayBase);
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.save();
      // Subtle overheat warm tint if reactor heat > 80%
      if (run.heat > 80) {
        ctx.shadowColor = 'rgba(255, 85, 35, 0.85)';
        ctx.shadowBlur = 14;
      } else if (isCobalt) {
        ctx.shadowColor = 'rgba(45, 195, 255, 0.55)';
        ctx.shadowBlur = 12;
      }
      ctx.drawImage(img, Math.round(locoX), locoY, locoW, locoH);
      ctx.restore();
    } else {
      // Fallback sleek placeholder while loading
      ctx.fillStyle = loco.palette.body;
      ctx.fillRect(Math.round(locoX), locoY + 12, locoW, locoH - 16);
    }

    // 4. Cobalt Chicken / Overdrive Plasma Trail & Exhaust Particles
    if (run.speed > 10 && Math.random() < (0.45 + run.throttle * 0.45)) {
      spawnParticle({
        x: locoX + 12,
        y: locoY + locoH * 0.48 + (Math.random() - 0.5) * 14,
        vx: -2.2 - run.speed * 0.055,
        vy: (Math.random() - 0.5) * 0.5,
        size: isCobalt ? 4 : 3,
        color: run.throttle > 1.0 ? '#ff6b3d' : loco.palette.trail,
        life: 0.55 + Math.random() * 0.3,
        maxLife: 0.85
      });
    }
    // Mag-rail under-sparks
    if (run.speed > 25 && Math.random() < 0.35) {
      spawnParticle({
        x: locoX + Math.random() * locoW,
        y: trackY + 1,
        vx: -3 - run.speed * 0.06,
        vy: -0.6 - Math.random() * 1.1,
        size: 2,
        color: isCobalt ? '#63f5ff' : '#ffe38f',
        life: 0.35,
        maxLife: 0.35
      });
    }

    // 5. Deflector Shield Energy Dome (when flared!)
    if (run.shieldActive > 0) {
      ctx.save();
      const alpha = Math.min(1, run.shieldActive * 1.8);
      ctx.strokeStyle = isCobalt ? `rgba(70,240,255,${0.9 * alpha})` : `rgba(110,225,255,${0.85 * alpha})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(locoX + locoW * 0.62, trackY - 36, locoW * 0.62, 56, 0, -Math.PI * 0.62, Math.PI * 0.42);
      ctx.stroke();

      const sg = ctx.createRadialGradient(locoX + locoW * 0.8, trackY - 36, 10, locoX + locoW * 0.8, trackY - 36, 95);
      sg.addColorStop(0, `rgba(95,235,255,${0.26 * alpha})`);
      sg.addColorStop(1, 'rgba(95,235,255,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(locoX + locoW * 0.8, trackY - 36, 95, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    return { locoW, locoH, noseX: locoX + locoW, noseY: trackY - 36 };
  }

  function drawHazardsAndEvents(events, trackY, trainNoseX) {
    if (!events || !events.length) return;
    events.forEach(ev => {
      if (ev.resolved && ev.fade <= 0) return;
      const ex = Math.round(ev.x);

      if (ev.type === 'debris') {
        // Spinning glowing asteroid/debris rock on collision course!
        const ey = Math.round(trackY - 36 + Math.sin(time * 5 + ev.id) * 6);
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(time * 2.4 + ev.id);
        ctx.fillStyle = '#73655d';
        ctx.fillRect(-14, -12, 28, 24);
        ctx.fillStyle = '#a38f82';
        ctx.fillRect(-10, -9, 14, 10);
        ctx.fillStyle = '#ff7b3b';
        ctx.fillRect(-4, -2, 8, 5);
        ctx.restore();
        // Danger bracket when approaching!
        if (!ev.resolved && ex > trainNoseX && ex < width - 20) {
          ctx.strokeStyle = '#ff5e4d';
          ctx.lineWidth = 2;
          ctx.strokeRect(ex - 20, ey - 20, 40, 40);
          ctx.fillStyle = '#ff8b7d';
          ctx.font = 'bold 10px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('SHIELD [E]', ex, ey - 26);
        }
      } else if (ev.type === 'flare') {
        // Sweeping Solar / Magnetic Lightning Storm Column!
        const fg = ctx.createLinearGradient(ex - 26, 0, ex + 26, 0);
        fg.addColorStop(0, 'rgba(255,90,60,0)');
        fg.addColorStop(0.5, ev.isMagnetic ? 'rgba(195,90,255,0.52)' : 'rgba(255,115,50,0.48)');
        fg.addColorStop(1, 'rgba(255,90,60,0)');
        ctx.fillStyle = fg;
        ctx.fillRect(ex - 26, 0, 52, trackY + 12);

        // Crackling pixel lightning bolt inside column
        ctx.strokeStyle = ev.isMagnetic ? '#e8b5ff' : '#ffe082';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ex, 10);
        for (let y = 30; y < trackY; y += 26) {
          ctx.lineTo(ex + Math.sin(time * 24 + y) * 10, y);
        }
        ctx.stroke();

        if (!ev.resolved && ex > trainNoseX) {
          ctx.fillStyle = '#ffd27a';
          ctx.font = 'bold 10px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(ev.isMagnetic ? 'MAG-SHEAR [E]' : 'SOLAR FLARE [E]', ex, 24);
        }
      } else if (ev.type === 'cryo') {
        // Cozy Free Cooling Cryo-Mist Cloud!
        const cg = ctx.createRadialGradient(ex, trackY - 38, 6, ex, trackY - 38, 52);
        cg.addColorStop(0, 'rgba(130,240,255,0.55)');
        cg.addColorStop(1, 'rgba(130,240,255,0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(ex, trackY - 38, 52, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#a8f4ff';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('CRYO MIST (-HEAT)', ex, trackY - 94);
      } else if (ev.type === 'slipstream') {
        // Luminous Cyan Booster Ring!
        ctx.strokeStyle = '#47f2ff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(ex, trackY - 36, 14, 48, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(ex, trackY - 36, 9, 40, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#7bf5ff';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SLIPSTREAM', ex, trackY - 92);
      } else if (ev.type === 'passing_train') {
        // Distant parallel space train streaking left-to-right/right-to-left! Blow whistle [H]!
        const py = trackY - 68;
        ctx.fillStyle = '#2d3b59';
        ctx.fillRect(ex - 95, py, 190, 14);
        ctx.fillStyle = '#ffda78';
        for (let w = 0; w < 10; w++) {
          ctx.fillRect(ex - 86 + w * 18, py + 4, 10, 5);
        }
        ctx.fillStyle = '#6cf0ff';
        ctx.fillRect(ex - 98, py + 2, 6, 10);
        if (!ev.saluted && ex > 120 && ex < width - 80) {
          ctx.fillStyle = '#ffe588';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('PASSING EXPRESS — SALUTE [H]!', ex, py - 10);
        }
      }
    });
  }

  function updateAndDrawFX(dt) {
    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // Whistle sound rings
    for (let i = whistleRings.length - 1; i >= 0; i--) {
      const w = whistleRings[i];
      w.r += dt * 155;
      w.life -= dt * 1.1;
      if (w.life <= 0) {
        whistleRings.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = w.color;
      ctx.globalAlpha = Math.max(0, w.life * 0.8);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Floating Feedback Text
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const f = floatTexts[i];
      f.y -= dt * 28;
      f.life -= dt;
      if (f.life <= 0) {
        floatTexts.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.min(1, f.life * 1.4);
      ctx.font = 'bold 13px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#070a14';
      ctx.fillText(f.text, Math.round(f.x) + 1, Math.round(f.y) + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, Math.round(f.x), Math.round(f.y));
    }
    ctx.globalAlpha = 1;

    // Slip-Gate Warp Flash
    if (warpFlash > 0) {
      warpFlash = Math.max(0, warpFlash - dt * 1.2);
      ctx.fillStyle = `rgba(110,235,255,${warpFlash * 0.75})`;
      ctx.fillRect(0, 0, width, height);
    }
  }

  return {
    init(canvasEl) {
      canvas = canvasEl;
      ctx = canvas.getContext('2d');
      initStars();
      preloadSprites();
      resize();
      window.addEventListener('resize', resize);
    },
    resize,
    spawnCoolantSteam(locoX, trackY) {
      for (let i = 0; i < 24; i++) {
        spawnParticle({
          x: locoX + 40 + Math.random() * 120,
          y: trackY - 58 + (Math.random() - 0.5) * 14,
          vx: -1.5 - Math.random() * 3.5,
          vy: -1.4 - Math.random() * 2.2,
          size: 4 + Math.floor(Math.random() * 4),
          color: i % 2 === 0 ? '#d8f8ff' : '#85e4ff',
          life: 0.75 + Math.random() * 0.4,
          maxLife: 1.15
        });
      }
    },
    spawnImpactSparks(x, y, deflected) {
      for (let i = 0; i < 22; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.5 + Math.random() * 4.5;
        spawnParticle({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 3,
          color: deflected ? (i % 2 === 0 ? '#68f2ff' : '#ffffff') : (i % 2 === 0 ? '#ff6a33' : '#ffcf54'),
          life: 0.55 + Math.random() * 0.3,
          maxLife: 0.85
        });
      }
    },
    addFloatText,
    triggerWhistle,
    triggerShake,
    triggerWarpFlash,
    getDimensions() { return { width, height, trackY: Math.round(height * 0.77), locoX: Math.round(width * 0.56), locoW: lastLocoW }; },

    render(dt, run, activeEvents) {
      if (!ctx || !run) return;
      time += dt;
      const moveSpeed = run.phase === 'transit' ? run.speed : 0;
      railOffset += moveSpeed * dt * 3.4;
      bgOffset += moveSpeed * dt * 0.85;

      const station = NL.STATIONS[run.stationIndex] || NL.STATIONS[0];
      const nextStation = NL.STATIONS[Math.min(NL.STATIONS.length - 1, run.stationIndex + 1)];
      const themeKey = run.phase === 'transit' && run.legTarget > 0 && (run.legDist / run.legTarget) > 0.52
        ? nextStation.theme
        : station.theme;
      const theme = NL.THEMES[themeKey] || NL.THEMES.venus;

      ctx.save();
      if (screenShake > 0.1) {
        const sx = (Math.random() - 0.5) * screenShake;
        const sy = (Math.random() - 0.5) * screenShake;
        ctx.translate(sx, sy);
        screenShake *= Math.pow(0.06, dt);
      }

      const trackY = Math.round(height * 0.77);
      const locoX = Math.round(width * 0.56);

      drawSkyAndPlanet(theme, run);

      // Draw station platform when docked OR approaching the final 14% of leg!
      if (run.phase === 'station' || run.phase === 'hurdle_intro') {
        drawStationPlatform(theme, trackY, run, width * 0.28);
      } else if (run.phase === 'transit' && run.legTarget > 0) {
        const pct = run.legDist / run.legTarget;
        if (pct > 0.86) {
          const ap = (pct - 0.86) / 0.14;
          drawStationPlatform(theme, trackY, run, width + 60 - ap * (width * 0.78));
        }
      }

      drawMagRailTrack(theme, trackY, run);

      // Draw Train & get nose coordinates
      const trainBox = drawTrain(run, trackY, locoX);

      // Draw Track Events & Hazards
      if (run.phase === 'transit') {
        drawHazardsAndEvents(activeEvents, trackY, trainBox.noseX);
      }

      // Draw Speed Lines during Overdrive!
      if (run.phase === 'transit' && run.throttle > 1.0 && run.speed > 95) {
        ctx.strokeStyle = run.locoId === 'cobalt_chicken' ? 'rgba(90,235,255,0.28)' : 'rgba(255,220,145,0.22)';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 8; i++) {
          const ly = 24 + ((i * 59 + time * 120) % (height - 60));
          const lx = width - ((time * 1200 + i * 270) % (width + 240));
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx + 110, ly);
          ctx.stroke();
        }
      }

      updateAndDrawFX(dt);
      ctx.restore();
    }
  };
})();

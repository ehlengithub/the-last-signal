const $ = selector => document.querySelector(selector);
const canvas = $('#overlay');
const ctx = canvas.getContext('2d');
const LOGICAL_W = 620;
const LOGICAL_H = 877;
const SCALE = canvas.width / LOGICAL_W;

const photos = [
  { x: 146, y: 416, angle: -0.21, subject: 'highway', code: 'IMG_2026_01', caption: 'DUSK RIDGE' },
  { x: 438, y: 410, angle: 0.17, subject: 'windows', code: 'IMG_2026_02', caption: 'RAIN APT 7B' },
  { x: 316, y: 316, angle: -0.06, subject: 'pier', code: 'IMG_2026_03', caption: 'HARBOR PIER' },
  { x: 458, y: 526, angle: -0.14, subject: 'skyline', code: 'IMG_2026_04', caption: 'LAST METRO' }
];

const particles = Array.from({ length: 96 }, (_, i) => ({
  x: Math.sin(i * 17.98) * (36 + (i % 41) * 4.2),
  y: Math.cos(i * 51.21) * (24 + (i % 33) * 3.1),
  size: 0.7 + (i % 5) * 0.48,
  phase: ((i * 31) % 97) / 97
}));

const voice = new Audio('./audio/fragment.mp3');
voice.preload = 'auto';
const status = $('#status');
let mode, tracking, frame, start, pausedAt, lastPhase, hit, audioContext, bed;
let muted = false;

function sound() {
  audioContext ??= new AudioContext();
  audioContext.resume();
}

function startBed() {
  stopBed();
  if (muted) return;
  const t = audioContext.currentTime;
  const gain = audioContext.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.09, t + 1.1);
  gain.gain.linearRampToValueAtTime(0.042, t + 11);
  gain.gain.linearRampToValueAtTime(0, t + 15.3);
  gain.connect(audioContext.destination);
  [46, 73, 127].forEach((frequency, i) => {
    const oscillator = audioContext.createOscillator();
    oscillator.type = i === 2 ? 'triangle' : 'sine';
    oscillator.frequency.value = frequency;
    oscillator.detune.setValueAtTime(-15, t);
    oscillator.detune.linearRampToValueAtTime(27, t + 14);
    oscillator.connect(gain);
    oscillator.start();
    oscillator.stop(t + 15.4);
  });
  bed = gain;
}

function stopBed() {
  if (bed) {
    bed.disconnect();
    bed = undefined;
  }
  voice.pause();
  voice.currentTime = 0;
}

function setStatus(text) {
  if (status.textContent !== text) status.textContent = text;
}

function reset(now = performance.now()) {
  start = now;
  hit = undefined;
  lastPhase = undefined;
  $('#replay').hidden = true;
  startBed();
}

function memoryPosition(photo, t, index) {
  const spread = Math.min(1, Math.max(0, (t - 3) / 2.2));
  const ease = 1 - Math.pow(1 - spread, 3);
  return {
    x: 312 + (photo.x - 312) * ease + Math.sin(t * 1.35 + index * 1.4) * 6.5,
    y: 540 + (photo.y - 540) * ease + Math.cos(t * 1.1 + index * 1.2) * 8.5
  };
}

function drawPhotoScene(subject, active) {
  const pw = 88, ph = 56, px = -44, py = -34;
  ctx.save();
  ctx.beginPath();
  ctx.rect(px, py, pw, ph);
  ctx.clip();

  if (subject === 'highway') {
    const sky = ctx.createLinearGradient(0, py, 0, py + ph);
    sky.addColorStop(0, active ? '#d68f78' : '#7b5b56');
    sky.addColorStop(0.55, '#3b2526');
    sky.addColorStop(1, '#140d0e');
    ctx.fillStyle = sky;
    ctx.fillRect(px, py, pw, ph);
    // Distant sun/moon glow
    const glow = ctx.createRadialGradient(14, -12, 1, 14, -12, 22);
    glow.addColorStop(0, 'rgba(255,222,190,0.85)');
    glow.addColorStop(1, 'rgba(255,140,100,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(px, py, pw, ph);
    // Layered mountain ridges
    ctx.fillStyle = '#261719';
    ctx.beginPath();
    ctx.moveTo(px, py + ph);
    ctx.lineTo(-44, -2); ctx.lineTo(-20, -14); ctx.lineTo(2, -4); ctx.lineTo(24, -18); ctx.lineTo(44, -5);
    ctx.lineTo(px + pw, py + ph);
    ctx.fill();
    // Perspective road & warm taillights
    ctx.fillStyle = '#181012';
    ctx.beginPath();
    ctx.moveTo(-2, 0); ctx.lineTo(6, 0); ctx.lineTo(28, 22); ctx.lineTo(-26, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,190,150,0.55)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(2, 1); ctx.lineTo(1, 22); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ff7258';
    ctx.fillRect(-5, 9, 2.5, 1.5); ctx.fillRect(1, 9, 2.5, 1.5);
  } else if (subject === 'windows') {
    const bg = ctx.createLinearGradient(0, py, 0, py + ph);
    bg.addColorStop(0, '#2a1d20');
    bg.addColorStop(1, '#110c0e');
    ctx.fillStyle = bg;
    ctx.fillRect(px, py, pw, ph);
    // Apartment block silhouette
    ctx.fillStyle = '#1e1518';
    ctx.fillRect(-36, -24, 34, 46);
    ctx.fillRect(4, -30, 34, 52);
    // Warm lit apartment windows
    const wins = [
      [-31, -18, true], [-21, -18, false], [-11, -18, true],
      [-31, -7, false], [-21, -7, true], [-11, -7, false],
      [-31, 4, true], [-21, 4, false],
      [10, -24, true], [20, -24, true], [30, -24, false],
      [10, -13, false], [20, -13, true], [30, -13, true],
      [10, -2, true], [20, -2, false], [30, -2, true]
    ];
    for (const [wx, wy, lit] of wins) {
      ctx.fillStyle = lit ? (active ? '#ffe3b8' : '#e6a580') : '#2e2224';
      ctx.fillRect(wx, wy, 6, 7);
    }
    // Rain streaks
    ctx.strokeStyle = 'rgba(255,210,195,0.22)';
    ctx.lineWidth = 0.7;
    for (let i = -38; i < 42; i += 9) {
      ctx.beginPath(); ctx.moveTo(i, -32); ctx.lineTo(i - 4, 22); ctx.stroke();
    }
  } else if (subject === 'pier') {
    const sky = ctx.createLinearGradient(0, py, 0, 2);
    sky.addColorStop(0, '#3a2224');
    sky.addColorStop(0.6, '#9c594b');
    sky.addColorStop(1, '#e8a888');
    ctx.fillStyle = sky;
    ctx.fillRect(px, py, pw, 36);
    // Water with shimmering sunset reflection
    const sea = ctx.createLinearGradient(0, 2, 0, py + ph);
    sea.addColorStop(0, '#4d2b2b');
    sea.addColorStop(1, '#120b0d');
    ctx.fillStyle = sea;
    ctx.fillRect(px, 2, pw, 22);
    ctx.fillStyle = 'rgba(255,212,178,0.5)';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(-10 - i * 1.5, 4 + i * 3, 20 + i * 3, 1.1);
    }
    // Wooden pier silhouette
    ctx.fillStyle = '#181011';
    ctx.fillRect(-44, 0, 56, 3);
    for (let x = -38; x <= 6; x += 11) ctx.fillRect(x, 3, 2, 16);
    // Tiny silhouette figure standing at pier edge
    ctx.beginPath(); ctx.arc(4, -5, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(2.7, -3.2, 2.6, 5);
  } else {
    const sky = ctx.createLinearGradient(0, py, 0, py + ph);
    sky.addColorStop(0, '#22171b');
    sky.addColorStop(0.65, '#4c2627');
    sky.addColorStop(1, '#140c0e');
    ctx.fillStyle = sky;
    ctx.fillRect(px, py, pw, ph);
    // City skyline towers
    const towers = [[-42, 6, 11], [-29, -8, 13], [-14, -18, 12], [0, -12, 14], [16, -22, 12], [30, -4, 13]];
    ctx.fillStyle = '#140e10';
    for (const [tx, ty, tw] of towers) {
      ctx.fillRect(tx, ty, tw, 24 - ty);
      ctx.fillStyle = 'rgba(255,155,120,0.45)';
      for (let wy = ty + 3; wy < 14; wy += 4) {
        ctx.fillRect(tx + 2, wy, tw - 4, 1.2);
      }
      ctx.fillStyle = '#140e10';
    }
    // Red signal tower beacon
    ctx.fillStyle = '#ff5a45';
    ctx.beginPath(); ctx.arc(22, -24, 1.8, 0, Math.PI * 2); ctx.fill();
  }

  // Subtle archival CRT scanlines + film vignette
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  for (let y = py; y < py + ph; y += 3) ctx.fillRect(px, y, pw, 0.8);
  if (active) {
    ctx.fillStyle = 'rgba(255,240,224,0.22)';
    ctx.fillRect(px, py + 12, pw, 5);
    ctx.fillRect(px, py + 34, pw, 3);
  }
  ctx.restore();
}

function drawMemory(photo, t, index, active) {
  const { x, y } = memoryPosition(photo, t, index);
  const w = 98, h = 76;
  ctx.save();
  ctx.translate(x + (active ? Math.sin(t * 82) * 3.5 : 0), y);
  ctx.rotate(photo.angle + Math.sin(t + index) * 0.065);

  // Subtle crimson/warm photographic glow
  ctx.shadowColor = active ? 'rgba(255,238,214,0.92)' : 'rgba(242,89,69,0.58)';
  ctx.shadowBlur = active ? 24 : 11;
  ctx.fillStyle = active ? '#fff1df' : '#dfd0c7';
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.shadowBlur = 0;

  // Inner dark border
  ctx.strokeStyle = active ? '#ff7d63' : '#947870';
  ctx.lineWidth = 0.9;
  ctx.strokeRect(-w / 2 + 0.5, -h / 2 + 0.5, w - 1, h - 1);

  drawPhotoScene(photo.subject, active);

  // Archival Polaroid caption footer
  ctx.fillStyle = '#2d1c19';
  ctx.font = '700 7.2px "SF Mono", "Menlo", monospace';
  ctx.fillText(`MEM 0${index + 1} · ${photo.caption}`, -44, 32);

  ctx.restore();
}

function draw(now) {
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
  if (start === undefined || pausedAt !== undefined) return;
  const t = (now - start) / 1000;
  const phase = t < 3 ? 'activate' : t < 14 ? 'explore' : 'closing';
  if (lastPhase !== phase) {
    lastPhase = phase;
    $('#viewer').dataset.phase = phase;
    setStatus({
      activate: 'Signal detected · recovering archive',
      explore: 'Touch a photograph to recover its memory',
      closing: 'Recovery complete'
    }[phase]);
    $('#replay').hidden = phase !== 'closing';
  }

  ctx.save();
  ctx.globalAlpha = Math.max(0, 1 - Math.max(0, t - 14) / 2);

  // Phase 1: Activation scan beam (0–3s)
  if (t < 3) {
    const y = 338 + (t / 3) * 282;
    const beam = ctx.createLinearGradient(0, y - 40, 0, y + 18);
    beam.addColorStop(0, 'rgba(255,70,58,0)');
    beam.addColorStop(0.72, 'rgba(255,80,60,0.62)');
    beam.addColorStop(1, 'rgba(255,70,58,0)');
    ctx.fillStyle = beam;
    ctx.fillRect(128, y - 40, 368, 58);
    ctx.fillStyle = '#ffb296';
    ctx.fillRect(128, y, 368, 2);
  }

  // Rising crimson dust particles
  particles.forEach(p => {
    const drift = (t * 0.24 + p.phase) % 1;
    ctx.fillStyle = p.size > 2 ? '#ffb8a0' : '#ff5540';
    ctx.beginPath();
    ctx.arc(316 + p.x * drift, 548 + p.y * drift - drift * 172, p.size * (1 - drift * 0.65), 0, 2 * Math.PI);
    ctx.fill();
  });

  // Phase 2: Explore (3–14s, 11s core interactive sequence)
  if (t > 3 && t < 14) {
    ctx.fillStyle = 'rgba(255,103,92,0.58)';
    for (let i = 0; i < 18; i++) {
      const gx = 232 + (i * 31 + Math.floor(t * 19) * 29) % 152;
      const gy = 406 + (i * 17 + Math.floor(t * 20) * 11) % 162;
      ctx.fillRect(gx, gy, 6 + (i % 4) * 10, 1 + (i % 3) * 0.8);
    }
    photos.forEach((photo, index) => drawMemory(photo, t, index, hit?.index === index && now - hit.time < 1200));
  }
  ctx.restore();

  // Phase 3: Closing (14s+)
  if (phase === 'closing') {
    ctx.globalAlpha = Math.min(1, (t - 14) * 1.7);
    ctx.fillStyle = 'rgba(18,10,12,0.93)';
    ctx.fillRect(68, 348, 484, 124);
    ctx.strokeStyle = '#ff826e';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(68, 348, 484, 124);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe5d9';
    ctx.font = '700 22px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText('Many signals are lost forever.', 310, 400);
    ctx.fillText('Some fragments remain.', 310, 434);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }
}

function selectMemory(x, y) {
  const now = performance.now();
  const t = (now - start) / 1000;
  if (lastPhase !== 'explore' || pausedAt !== undefined) return;
  const index = photos.findIndex((photo, i) => {
    const center = memoryPosition(photo, t, i);
    return Math.abs(x - center.x) < 52 && Math.abs(y - center.y) < 42;
  });
  if (index === -1) return;
  hit = { index, time: now };
  setStatus(`Memory 0${index + 1} (${photos[index].caption}) · voice fragment recovered`);
  if (!muted) {
    voice.currentTime = 0;
    voice.play().catch(() => setStatus('Memory recovered · audio unavailable'));
  }
}

canvas.addEventListener('pointerup', event => {
  const bounds = canvas.getBoundingClientRect();
  selectMemory(
    ((event.clientX - bounds.left) / bounds.width) * LOGICAL_W,
    ((event.clientY - bounds.top) / bounds.height) * LOGICAL_H
  );
});

function openViewer(next) {
  mode = next;
  sound();
  $('#intro').hidden = true;
  $('#viewer').hidden = false;
  $('#flat').hidden = next !== 'preview';
  $('#camera').hidden = next !== 'camera';
  $('#replay').hidden = true;
  delete $('#viewer').dataset.phase;
}

$('#preview').onclick = () => {
  openViewer('preview');
  reset();
  const step = now => {
    draw(now);
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
};

$('#scan').onclick = async () => {
  openViewer('camera');
  setStatus('Opening camera…');
  $('#back').disabled = true;
  try {
    const [{ MindARThree }, three] = await Promise.all([
      import('./vendor/mindar-image-three.prod.js'),
      import('three')
    ]);
    const host = $('#camera');
    const ar = new MindARThree({
      container: host,
      imageTargetSrc: './poster.mind',
      uiLoading: 'no',
      uiScanning: 'no',
      uiError: 'no'
    });
    tracking = ar;
    const { renderer, scene, camera } = ar;
    const anchor = ar.addAnchor(0);
    const texture = new three.CanvasTexture(canvas);
    texture.colorSpace = three.SRGBColorSpace;
    const plane = new three.Mesh(
      new three.PlaneGeometry(1, LOGICAL_H / LOGICAL_W),
      new three.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false })
    );
    anchor.group.add(plane);
    anchor.onTargetFound = () => {
      host.dataset.tracked = 'true';
      const now = performance.now();
      if (start === undefined) reset(now);
      else {
        start += now - pausedAt;
        setStatus('Poster found · recovery resumed');
      }
      pausedAt = undefined;
    };
    anchor.onTargetLost = () => {
      host.dataset.tracked = 'false';
      pausedAt = performance.now();
      setStatus('Poster out of frame · point your camera at it');
    };
    const ray = new three.Raycaster();
    const pointer = new three.Vector2();
    renderer.domElement.addEventListener('pointerup', event => {
      if (!anchor.group.visible) return;
      const box = renderer.domElement.getBoundingClientRect();
      pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2);
      ray.setFromCamera(pointer, camera);
      const match = ray.intersectObject(plane)[0];
      if (match) selectMemory(match.uv.x * LOGICAL_W, (1 - match.uv.y) * LOGICAL_H);
    });
    await ar.start();
    setStatus('Point your camera at the printed poster');
    renderer.setAnimationLoop(() => {
      draw(performance.now());
      texture.needsUpdate = true;
      renderer.render(scene, camera);
    });
  } catch (error) {
    console.error(error);
    closeViewer();
    $('#error').textContent = 'Camera could not start. Check camera permission and use HTTPS or localhost.';
  } finally {
    $('#back').disabled = false;
  }
};

function closeViewer() {
  if (mode === 'preview') cancelAnimationFrame(frame);
  if (tracking) {
    tracking.renderer.setAnimationLoop(null);
    if (tracking.controller) tracking.stop();
    $('#camera').querySelector('video')?.srcObject?.getTracks().forEach(track => track.stop());
    tracking.renderer.dispose();
    tracking = undefined;
  }
  $('#camera').replaceChildren();
  delete $('#camera').dataset.tracked;
  stopBed();
  start = pausedAt = undefined;
  $('#viewer').hidden = true;
  $('#intro').hidden = false;
}

$('#back').onclick = closeViewer;
$('#mute').onclick = () => {
  muted = !muted;
  $('#mute').textContent = muted ? 'Unmute' : 'Mute';
  $('#mute').setAttribute('aria-pressed', muted);
  if (muted) stopBed();
  else if (start !== undefined && (performance.now() - start) / 1000 < 14) startBed();
};
$('#replay').onclick = () => {
  if (pausedAt === undefined) reset();
};

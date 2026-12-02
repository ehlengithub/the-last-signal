const canvas = document.querySelector('canvas');
const art = canvas.getContext('2d');
const W = 1500, H = 1240;
const SCALE = canvas.width / W;
art.scale(SCALE, SCALE);

let seed = 613;
const random = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);

function line(points, color, width = 2) {
  art.beginPath();
  art.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) art.lineTo(...points[i]);
  art.lineWidth = width;
  art.lineCap = 'round';
  art.lineJoin = 'round';
  art.strokeStyle = color;
  art.stroke();
}

function polygon(points, color) {
  art.beginPath();
  art.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) art.lineTo(...points[i]);
  art.closePath();
  art.fillStyle = color;
  art.fill();
}

// 1. Deep archival gallery backdrop with subtle crimson spotlight
const room = art.createRadialGradient(756, 548, 25, 735, 575, 810);
room.addColorStop(0, '#6e2c24');
room.addColorStop(0.28, '#3d1d1c');
room.addColorStop(0.58, '#1b1416');
room.addColorStop(1, '#090a0b');
art.fillStyle = room;
art.fillRect(0, 0, W, H);

// Fine archival film grain (crisp sub-pixel dots, never blobby)
for (let i = 0; i < 22000; i++) {
  const x = random() * W, y = random() * H;
  art.fillStyle = random() > 0.52 ? 'rgba(255,190,158,0.065)' : 'rgba(0,0,0,0.16)';
  art.fillRect(x, y, 0.8 + random() * 1.1, 0.8 + random() * 1.1);
}

// Precision museum measurement grid
for (let x = 60; x < W; x += 68) line([[x, 78], [x, 1110]], 'rgba(165,122,112,0.12)', 0.75);
for (let y = 96; y < H; y += 67) line([[45, y], [1455, y]], 'rgba(165,122,112,0.12)', 0.75);

// 2. Museum pedestal & display case geometry
const topFace = [[326, 267], [810, 159], [1192, 320], [634, 425]];
const frontFace = [[326, 267], [634, 425], [634, 1020], [326, 851]];
const rightFace = [[634, 425], [1192, 320], [1192, 906], [634, 1020]];
const backLeftEdge = [[810, 159], [810, 728]];

// Back interior edges of glass vitrine (adds real 3D museum depth)
line(backLeftEdge, 'rgba(225,178,162,0.16)', 1.2);
line([[326, 851], [810, 728], [1192, 906]], 'rgba(225,178,162,0.14)', 1.2);

// Pedestal base
polygon([[326, 851], [634, 1020], [1192, 906], [898, 742]], '#121113');
polygon([[326, 851], [634, 1020], [634, 1112], [326, 938]], '#241d1f');
polygon([[634, 1020], [1192, 906], [1192, 994], [634, 1112]], '#171416');

// Inner velvet/stone plinth block
polygon([[522, 836], [688, 926], [992, 868], [824, 786]], '#3e2c2d');
polygon([[522, 836], [688, 926], [688, 964], [522, 878]], '#231b1c');
polygon([[688, 926], [992, 868], [992, 906], [688, 964]], '#181314');
line([[522, 836], [688, 926], [992, 868]], 'rgba(235,176,158,0.28)', 1.2);

// Soft cast shadow under smartphone on plinth
art.save();
const plinthShadow = art.createRadialGradient(755, 848, 12, 755, 848, 145);
plinthShadow.addColorStop(0, 'rgba(0,0,0,0.72)');
plinthShadow.addColorStop(1, 'rgba(0,0,0,0)');
art.fillStyle = plinthShadow;
art.beginPath();
art.ellipse(755, 850, 148, 44, -0.08, 0, Math.PI * 2);
art.fill();
art.restore();

// 3. Excavated rusted smartphone artifact (razor-sharp metallic & glass detailing)
art.save();
art.translate(758, 598);
art.rotate(0.19);

// Warm crimson aura behind device
const halo = art.createRadialGradient(0, 12, 30, 0, 12, 290);
halo.addColorStop(0, 'rgba(242,89,69,0.34)');
halo.addColorStop(0.55, 'rgba(180,55,42,0.10)');
halo.addColorStop(1, 'rgba(0,0,0,0)');
art.fillStyle = halo;
art.fillRect(-320, -340, 640, 680);

// 3D side chassis thickness (extruded right/bottom rim)
art.beginPath();
art.roundRect(-124, -242, 260, 512, 40);
art.fillStyle = '#251a18';
art.fill();

// Outer brushed & oxidized titanium chassis
art.beginPath();
art.roundRect(-130, -248, 260, 510, 38);
const bevel = art.createLinearGradient(-130, -245, 130, 268);
bevel.addColorStop(0, '#a6927d');
bevel.addColorStop(0.18, '#614a40');
bevel.addColorStop(0.38, '#382a27');
bevel.addColorStop(0.62, '#9d6249');
bevel.addColorStop(0.84, '#4c2c24');
bevel.addColorStop(1, '#1f1716');
art.fillStyle = bevel;
art.fill();

// Side hardware buttons (volume & power)
art.fillStyle = '#7f5747';
art.fillRect(-134, -138, 5, 42);
art.fillRect(-134, -84, 5, 42);
art.fillRect(130, -108, 5, 58);

// Clip inside chassis for fine patina & corrosion pitting (no ugly huge ellipses!)
art.save();
art.beginPath();
art.roundRect(-130, -248, 260, 510, 38);
art.clip();

// Fine brushed metal grain + micro oxidation specks around bezel
for (let i = 0; i < 3600; i++) {
  const rx = random() * 260 - 130;
  const ry = random() * 510 - 248;
  // concentrate corrosion near edges and corners
  const edgeDist = Math.min(130 - Math.abs(rx), 255 - Math.abs(ry));
  if (edgeDist < 24 || random() < 0.18) {
    const palette = ['#2a1814', '#6d3522', '#9c4f31', '#c27954', '#493c36'];
    art.fillStyle = palette[i % palette.length] + (edgeDist < 18 ? '99' : '44');
    art.fillRect(rx, ry, 1 + random() * 3.5, 0.8 + random() * 2.2);
  }
}

// Recessed OLED glass screen
art.beginPath();
art.roundRect(-114, -231, 228, 470, 26);
const screen = art.createRadialGradient(18, 72, 6, 6, 18, 235);
screen.addColorStop(0, '#6a2c22');
screen.addColorStop(0.34, '#29171b');
screen.addColorStop(0.72, '#101014');
screen.addColorStop(1, '#07090b');
art.fillStyle = screen;
art.fill();

// Inner screen bezel specular rim
art.strokeStyle = 'rgba(218,148,124,0.55)';
art.lineWidth = 2;
art.stroke();

// Clip inside screen for OLED residue, scanlines, and crisp glass fractures
art.save();
art.beginPath();
art.roundRect(-114, -231, 228, 470, 26);
art.clip();

// Subtle dead-pixel scanlines & signal interference bars
for (let y = -225; y < 235; y += 4) {
  art.fillStyle = 'rgba(255,130,105,0.035)';
  art.fillRect(-114, y, 228, 1);
}
for (let i = 0; i < 58; i++) {
  const y = random() * 430 - 215;
  const x = random() * 190 - 98;
  const len = 10 + random() * 68;
  art.fillStyle = i % 5 === 0 ? 'rgba(242,110,88,0.28)' : 'rgba(210,192,182,0.14)';
  art.fillRect(x, y, len, i % 6 === 0 ? 2 : 1);
}

// Subtle ghosted lockscreen time & archaeological signal telemetry
art.fillStyle = 'rgba(255,182,162,0.16)';
art.font = '700 42px "Helvetica Neue", Arial, sans-serif';
art.textAlign = 'center';
art.fillText('00:00', 0, -118);
art.font = '600 11px "SF Mono", "Menlo", monospace';
art.fillStyle = 'rgba(235,142,122,0.38)';
art.fillText('SIGNAL LOST · ARCHIVE 014', 0, -92);

// Edge rust creep & fine dust deposits along screen perimeter
for (let i = 0; i < 900; i++) {
  const side = i % 4;
  let rx, ry;
  if (side === 0) { rx = -114 + random() * 24; ry = -230 + random() * 465; }
  else if (side === 1) { rx = 90 + random() * 24; ry = -230 + random() * 465; }
  else if (side === 2) { rx = -114 + random() * 228; ry = -231 + random() * 26; }
  else { rx = -114 + random() * 228; ry = 205 + random() * 34; }
  const r = 0.6 + random() * 2.6;
  art.fillStyle = i % 3 === 0 ? 'rgba(130,58,34,0.34)' : 'rgba(38,20,16,0.42)';
  art.beginPath();
  art.arc(rx, ry, r, 0, Math.PI * 2);
  art.fill();
}

// Diagonal glass sheen reflection across fractured display
polygon([[-114, -180], [-42, -231], [48, 239], [-32, 239]], 'rgba(255,226,214,0.055)');
polygon([[38, -231], [74, -231], [114, -80], [114, -20]], 'rgba(255,226,214,0.04)');

// Primary impact point & crisp multi-layer glass fracture web
const impact = [36, -64];
const mainCracks = [
  [impact, [92, -132], [114, -168]],
  [impact, [18, 12], [-18, 36], [-72, 118], [-114, 152]],
  [[18, 12], [82, 48], [114, 38]],
  [[-18, 36], [19, 102], [50, 170], [26, 239]],
  [impact, [-12, -104], [-58, -96], [-114, -142]],
  [[19, 102], [78, 130], [114, 110]],
  [[-72, 118], [-62, 188], [-82, 239]],
  [[82, 48], [74, 76], [114, 98]],
  [impact, [62, -22], [114, -4]],
  [impact, [-24, -46], [-78, -28], [-114, -44]]
];
const microCracks = [
  [[18, 12], [-12, -8], [-44, 6]],
  [[-18, 36], [-54, 48], [-82, 74]],
  [[50, 170], [88, 186]],
  [[-12, -104], [-22, -148], [-4, -190]],
  [[62, -22], [84, -48]],
  [[19, 102], [-14, 134], [-28, 172]]
];

// Shadow pass behind cracks for realistic glass depth
mainCracks.forEach(pts => line(pts.map(([x, y]) => [x + 1.2, y + 1.4]), 'rgba(0,0,0,0.65)', 2.4));
// Bright refracted glass edge pass
mainCracks.forEach(pts => line(pts, 'rgba(252,208,190,0.82)', 1.55));
microCracks.forEach(pts => line(pts, 'rgba(245,188,168,0.45)', 0.85));

// Impact shatter star
art.fillStyle = 'rgba(255,228,214,0.85)';
art.beginPath();
art.arc(impact[0], impact[1], 3.2, 0, Math.PI * 2);
art.fill();

// Dynamic island / earpiece notch
art.fillStyle = '#090808';
art.beginPath();
art.roundRect(-38, -218, 76, 15, 8);
art.fill();
art.strokeStyle = 'rgba(255,190,170,0.18)';
art.lineWidth = 1;
art.stroke();

// Crisp NO CARRIER readout
art.font = '700 17px "SF Mono", "Menlo", "Courier New", monospace';
art.fillStyle = '#f28c78';
art.textAlign = 'center';
art.fillText('NO CARRIER', 0, 196);
art.textAlign = 'left';

art.restore(); // end screen clip
art.restore(); // end chassis clip

// Outer chamfer specular highlight
art.beginPath();
art.roundRect(-130, -248, 260, 510, 38);
art.strokeStyle = 'rgba(244,200,178,0.34)';
art.lineWidth = 1.6;
art.stroke();

art.restore(); // end phone transform

// 4. Front glass vitrine panels, bevels & museum reflections
polygon(topFace, 'rgba(220,192,175,0.065)');
polygon(frontFace, 'rgba(242,196,186,0.045)');
polygon(rightFace, 'rgba(218,164,148,0.035)');

// Crisp glass reflection streaks
polygon([[358, 294], [408, 320], [508, 898], [462, 874]], 'rgba(255,232,218,0.065)');
polygon([[422, 328], [438, 336], [534, 912], [520, 904]], 'rgba(255,232,218,0.04)');
polygon([[1082, 344], [1132, 335], [948, 944], [902, 952]], 'rgba(255,232,218,0.045)');

// Crisp glass edges & double-bevel interior framing
for (const face of [topFace, frontFace, rightFace]) {
  line([...face, face[0]], 'rgba(245,187,170,0.58)', 2.1);
}
line([[344, 286], [620, 434], [620, 998]], 'rgba(245,187,170,0.24)', 1.2);
line([[650, 436], [1178, 336], [1178, 894]], 'rgba(245,187,170,0.24)', 1.2);

// Floating archival dust motes in the spotlight
for (let i = 0; i < 190; i++) {
  const x = 285 + random() * 930;
  const y = 195 + random() * 845;
  const r = 0.45 + random() * 1.9;
  art.fillStyle = i % 5 === 0 ? 'rgba(255,156,104,0.48)' : 'rgba(196,168,154,0.24)';
  art.beginPath();
  art.arc(x, y, r, 0, Math.PI * 2);
  art.fill();
}

// 5. Museum archive plaque under display case
polygon([[516, 1044], [984, 1044], [984, 1112], [516, 1112]], 'rgba(22,16,16,0.94)');
line([[516, 1044], [984, 1044], [984, 1112], [516, 1112], [516, 1044]], 'rgba(208,148,136,0.65)', 1.5);
line([[522, 1050], [978, 1050], [978, 1106], [522, 1106], [522, 1050]], 'rgba(208,148,136,0.22)', 0.8);
art.fillStyle = '#f0c6b8';
art.font = '700 15.5px "SF Mono", "Menlo", "Courier New", monospace';
art.fillText('OBJECT 014  ·  PERSONAL COMMUNICATOR', 544, 1074);
art.fillText('PROVENANCE  ·  RELAY STATION K-17', 544, 1098);

// Corner archival registration reticles
for (const [x, y] of [[65, 108], [1435, 108], [65, 1138], [1435, 1138]]) {
  line([[x - 16, y], [x + 16, y]], '#c88f84', 1.6);
  line([[x, y - 16], [x, y + 16]], '#c88f84', 1.6);
}

// Bottom-left excavation coordinates
art.fillStyle = '#c8a694';
art.font = '600 16px "SF Mono", "Menlo", "Courier New", monospace';
art.fillText('EXCAVATION SITE  K-17', 78, 1094);
art.fillText('MEDIUM  /  SILICON, GLASS, MEMORY', 78, 1119);

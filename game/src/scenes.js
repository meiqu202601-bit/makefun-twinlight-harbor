const W = 1000;
const H = 560;

const differences = [
  { id: 'sunrise', name: 'The sun has changed color', x: 145, y: 112, radius: 47 },
  { id: 'cloud', name: 'A little cloud has drifted', x: 474, y: 108, radius: 37 },
  { id: 'gull', name: 'One gull has flown away', x: 590, y: 178, radius: 35 },
  { id: 'beacon', name: 'The lighthouse beam glows gold', x: 705, y: 159, radius: 50 },
  { id: 'window', name: 'A harbor window is dark', x: 682, y: 263, radius: 26 },
  { id: 'sail', name: 'A sail is a different color', x: 344, y: 374, radius: 40 },
  { id: 'buoy', name: 'A buoy has appeared', x: 884, y: 444, radius: 27 },
  { id: 'dock', name: 'A dock lantern is missing', x: 110, y: 438, radius: 24 },
];

const has = (active, id) => active instanceof Set ? active.has(id) : Boolean(active?.[id]);

function linear(ctx, x0, y0, x1, y1, stops) {
  const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) gradient.addColorStop(at, color);
  return gradient;
}

function ellipse(ctx, x, y, rx, ry, fill, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function cloud(ctx, x, y, s = 1, alpha = 0.67) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fff0d6';
  ctx.beginPath();
  ctx.ellipse(0, 10, 52, 13, 0, 0, Math.PI * 2);
  ctx.ellipse(-26, 4, 24, 16, -.18, 0, Math.PI * 2);
  ctx.ellipse(-4, -7, 24, 23, 0, 0, Math.PI * 2);
  ctx.ellipse(20, 1, 24, 18, .16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff9e9';
  ctx.beginPath();
  ctx.ellipse(-4, -10, 17, 15, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function bird(ctx, x, y, s = 1, color = '#657487') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, 2);
  ctx.quadraticCurveTo(-6, -7, 0, 1);
  ctx.quadraticCurveTo(6, -7, 13, 0);
  ctx.stroke();
  ctx.restore();
}

function house(ctx, x, y, width, height, wall, roof, opts = {}) {
  const { gable = true, windows = 2, trim = '#f2d6ad', door = true, roofLines = true } = opts;
  ctx.save();
  ctx.shadowColor = 'rgba(57, 55, 62, .2)';
  ctx.shadowBlur = 9;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = wall;
  ctx.fillRect(x, y, width, height);
  ctx.shadowColor = 'transparent';
  if (gable) {
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(x - 9, y + 3);
    ctx.lineTo(x + width / 2, y - height * .38);
    ctx.lineTo(x + width + 9, y + 3);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = roof;
    ctx.fillRect(x - 6, y - 10, width + 12, 12);
  }
  ctx.strokeStyle = 'rgba(255, 227, 184, .3)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 2, y + height - 2);
  ctx.lineTo(x + width - 2, y + height - 2);
  ctx.stroke();
  if (roofLines && gable) {
    ctx.strokeStyle = 'rgba(74, 48, 51, .19)';
    ctx.lineWidth = 1.4;
    for (let r = 0; r < 4; r++) {
      const yy = y - height * .29 + r * 9;
      const inset = Math.max(4, (r + 1) * 7);
      ctx.beginPath();
      ctx.moveTo(x + inset, yy);
      ctx.lineTo(x + width - inset, yy);
      ctx.stroke();
    }
  }
  const windowW = 11;
  const windowH = 15;
  const spacing = width / (windows + 1);
  for (let i = 1; i <= windows; i++) {
    const wx = x + spacing * i - windowW / 2;
    const wy = y + Math.min(20, height * .27);
    ctx.fillStyle = '#784d4a';
    ctx.fillRect(wx - 2, wy - 2, windowW + 4, windowH + 4);
    ctx.fillStyle = '#ffe4a0';
    ctx.fillRect(wx, wy, windowW, windowH);
    ctx.strokeStyle = 'rgba(126, 87, 67, .78)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(wx + windowW / 2, wy);
    ctx.lineTo(wx + windowW / 2, wy + windowH);
    ctx.moveTo(wx, wy + windowH / 2);
    ctx.lineTo(wx + windowW, wy + windowH / 2);
    ctx.stroke();
    ellipse(ctx, wx + 2.5, wy + 3, 2, 3, '#fff3c9', .7);
  }
  if (door) {
    ctx.fillStyle = '#684b49';
    ctx.fillRect(x + width / 2 - 7, y + height - 27, 14, 27);
    ctx.fillStyle = '#eacb9d';
    ellipse(ctx, x + width / 2 + 4, y + height - 14, 1.2, 1.2, '#f3d89e');
  }
  ctx.restore();
}

function drawLighthouse(ctx, active) {
  const beamColor = has(active, 'beacon') ? 'rgba(255, 214, 126, .68)' : 'rgba(255, 245, 204, .36)';
  const beamGradient = ctx.createLinearGradient(799, 222, 590, 150);
  beamGradient.addColorStop(0, beamColor);
  beamGradient.addColorStop(1, 'rgba(255, 232, 179, 0)');
  ctx.fillStyle = beamGradient;
  ctx.beginPath();
  ctx.moveTo(795, 214);
  ctx.lineTo(580, 136);
  ctx.lineTo(643, 99);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.shadowColor = 'rgba(70, 55, 61, .24)';
  ctx.shadowBlur = 11;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#f3e5cb';
  ctx.beginPath();
  ctx.moveTo(790, 191);
  ctx.lineTo(847, 191);
  ctx.lineTo(862, 365);
  ctx.lineTo(775, 365);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#c76f61';
  ctx.beginPath();
  ctx.moveTo(784, 197);
  ctx.lineTo(817, 159);
  ctx.lineTo(852, 197);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f9e3ba';
  ctx.fillRect(800, 173, 33, 18);
  ctx.fillStyle = '#d7c8ac';
  ctx.fillRect(795, 189, 43, 8);
  ctx.fillStyle = '#7d5150';
  ctx.fillRect(800, 199, 37, 17);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(804, 202, 29, 11);
  ctx.strokeStyle = '#9b6054';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(818, 202);
  ctx.lineTo(818, 213);
  ctx.stroke();
  ctx.fillStyle = '#c27664';
  ctx.fillRect(791, 224, 67, 8);
  ctx.fillStyle = '#f5e6ca';
  ctx.fillRect(788, 232, 72, 131);
  ctx.fillStyle = '#ddc8a9';
  ctx.fillRect(788, 232, 11, 131);
  ctx.fillStyle = '#cf7967';
  ctx.fillRect(788, 267, 72, 17);
  ctx.fillStyle = '#f6e8cd';
  ctx.fillRect(788, 284, 72, 18);
  ctx.fillStyle = '#cf7967';
  ctx.fillRect(788, 318, 72, 15);
  ctx.fillStyle = '#8b6558';
  ctx.fillRect(811, 336, 25, 27);
  ctx.fillStyle = '#f5d894';
  ctx.fillRect(817, 343, 13, 20);
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(791, 236);
  ctx.lineTo(791, 260);
  ctx.moveTo(794, 306);
  ctx.lineTo(794, 314);
  ctx.stroke();
  ctx.fillStyle = '#f2e5ce';
  ctx.beginPath();
  ctx.ellipse(824, 364, 54, 7, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBoat(ctx, x, y, scale, sailColor, second = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(28, 53, 70, .2)';
  ctx.beginPath();
  ctx.ellipse(4, 31, 82, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = second ? '#624e4f' : '#855849';
  ctx.beginPath();
  ctx.moveTo(-71, 3);
  ctx.lineTo(68, 3);
  ctx.lineTo(48, 28);
  ctx.quadraticCurveTo(0, 42, -50, 26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e7c89e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-64, 5);
  ctx.quadraticCurveTo(0, 14, 63, 5);
  ctx.stroke();
  ctx.strokeStyle = '#634b48';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 1);
  ctx.lineTo(0, -89);
  ctx.stroke();
  ctx.fillStyle = sailColor;
  ctx.beginPath();
  ctx.moveTo(-3, -82);
  ctx.lineTo(-3, -14);
  ctx.lineTo(-49, -15);
  ctx.quadraticCurveTo(-29, -59, -3, -82);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 248, 222, .57)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-6, -76);
  ctx.lineTo(-42, -20);
  ctx.stroke();
  ctx.fillStyle = '#f5ead2';
  ctx.beginPath();
  ctx.moveTo(4, -71);
  ctx.lineTo(45, -14);
  ctx.lineTo(4, -14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(136, 105, 88, .33)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(9, -64);
  ctx.lineTo(38, -20);
  ctx.stroke();
  if (second) {
    ctx.fillStyle = '#f0d7b4';
    ctx.fillRect(-21, -1, 32, 4);
  } else {
    ctx.fillStyle = '#d5a66f';
    ctx.fillRect(-20, -1, 27, 4);
  }
  ctx.restore();
}

export function drawHarbor(ctx, active = new Set()) {
  ctx.save();
  ctx.clearRect(0, 0, W, H);

  const sky = linear(ctx, 0, 0, 0, 370, [
    [0, '#d98580'], [.32, '#f0aa8d'], [.67, '#f6c99c'], [1, '#f7d8ac'],
  ]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 370);
  const glow = ctx.createRadialGradient(160, 112, 6, 160, 112, 290);
  glow.addColorStop(0, 'rgba(255, 231, 172, .49)');
  glow.addColorStop(.38, 'rgba(255, 213, 170, .16)');
  glow.addColorStop(1, 'rgba(255, 213, 170, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, 350);

  const sunColor = has(active, 'sunrise') ? '#fff1be' : '#f7c88e';
  const sunHalo = ctx.createRadialGradient(145, 112, 34, 145, 112, 73);
  sunHalo.addColorStop(0, 'rgba(255, 225, 166, .28)');
  sunHalo.addColorStop(1, 'rgba(255, 225, 166, 0)');
  ctx.fillStyle = sunHalo;
  ctx.fillRect(62, 29, 166, 166);
  ellipse(ctx, 145, 112, 35, 35, sunColor);
  ellipse(ctx, 135, 101, 9, 6, '#fff1cc', .35);
  cloud(ctx, 310, 81, .78, .54);
  cloud(ctx, has(active, 'cloud') ? 490 : 458, 109, .68, .57);
  cloud(ctx, 656, 95, .53, .42);

  ctx.fillStyle = '#b77d82';
  ctx.beginPath();
  ctx.moveTo(0, 260);
  ctx.lineTo(0, 217);
  ctx.lineTo(84, 159);
  ctx.lineTo(153, 217);
  ctx.lineTo(249, 146);
  ctx.lineTo(350, 235);
  ctx.lineTo(445, 174);
  ctx.lineTo(542, 239);
  ctx.lineTo(628, 180);
  ctx.lineTo(739, 250);
  ctx.lineTo(839, 170);
  ctx.lineTo(1000, 255);
  ctx.lineTo(1000, 337);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(245, 203, 169, .44)';
  ctx.beginPath();
  ctx.moveTo(0, 242);
  ctx.lineTo(84, 159);
  ctx.lineTo(111, 183);
  ctx.lineTo(86, 176);
  ctx.lineTo(41, 229);
  ctx.lineTo(0, 256);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#9f747d';
  ctx.beginPath();
  ctx.moveTo(0, 283);
  ctx.lineTo(88, 227);
  ctx.lineTo(193, 284);
  ctx.lineTo(306, 218);
  ctx.lineTo(436, 294);
  ctx.lineTo(563, 228);
  ctx.lineTo(704, 294);
  ctx.lineTo(834, 228);
  ctx.lineTo(1000, 293);
  ctx.lineTo(1000, 353);
  ctx.lineTo(0, 353);
  ctx.closePath();
  ctx.fill();

  const water = linear(ctx, 0, 318, 0, 560, [
    [0, '#7ca1a5'], [.27, '#638f9a'], [.62, '#426f83'], [1, '#2d526d'],
  ]);
  ctx.fillStyle = water;
  ctx.fillRect(0, 320, W, H - 320);
  const waterGlow = ctx.createLinearGradient(0, 325, 0, 515);
  waterGlow.addColorStop(0, 'rgba(248, 204, 157, .28)');
  waterGlow.addColorStop(.7, 'rgba(242, 188, 145, 0)');
  ctx.fillStyle = waterGlow;
  ctx.fillRect(0, 322, W, 205);
  ctx.strokeStyle = 'rgba(255, 225, 181, .29)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 13; i++) {
    const x = 20 + i * 79;
    const y = 332 + (i % 4) * 9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 18, y - 2, x + 39, y + 1);
    ctx.stroke();
  }

  ctx.fillStyle = '#715f61';
  ctx.beginPath();
  ctx.moveTo(0, 314);
  ctx.lineTo(1000, 314);
  ctx.lineTo(1000, 365);
  ctx.lineTo(0, 353);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#bd8b79';
  ctx.beginPath();
  ctx.moveTo(0, 311);
  ctx.quadraticCurveTo(300, 320, 570, 313);
  ctx.quadraticCurveTo(770, 307, 1000, 315);
  ctx.lineTo(1000, 325);
  ctx.quadraticCurveTo(700, 317, 0, 322);
  ctx.closePath();
  ctx.fill();

  house(ctx, 36, 245, 84, 75, '#bf7469', '#664c59', { windows: 2 });
  house(ctx, 111, 220, 96, 101, '#e1b78e', '#914f52', { windows: 2 });
  house(ctx, 201, 255, 80, 68, '#728a82', '#66515a', { windows: 2 });
  house(ctx, 273, 233, 103, 87, '#e6c49c', '#76535b', { windows: 2 });
  house(ctx, 366, 261, 81, 61, '#cf8070', '#774d55', { windows: 2 });
  house(ctx, 436, 229, 101, 94, '#88988a', '#73555a', { windows: 2 });
  house(ctx, 526, 249, 93, 73, '#d69d7c', '#794c52', { windows: 2 });
  house(ctx, 612, 235, 99, 86, '#d9b78e', '#8e5554', { windows: 2 });
  house(ctx, 695, 266, 76, 57, '#8e8d7e', '#76535a', { windows: 2 });

  ctx.fillStyle = '#7c544f';
  ctx.fillRect(52, 237, 9, 12);
  ctx.fillStyle = '#f1d8ae';
  ctx.fillRect(55, 230, 3, 7);
  ctx.fillStyle = '#bd6c5e';
  ctx.fillRect(659, 222, 5, 23);
  ctx.beginPath();
  ctx.moveTo(661, 218);
  ctx.lineTo(674, 225);
  ctx.lineTo(661, 231);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,230,190,.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(673, 226);
  ctx.lineTo(684, 229);
  ctx.stroke();
  drawLighthouse(ctx, active);

  // The warm window at the center quay is the one small window that changes.
  if (has(active, 'window')) {
    ctx.fillStyle = '#84615a';
    ctx.fillRect(676, 255, 13, 17);
    ctx.strokeStyle = '#d8b891';
    ctx.lineWidth = 1;
    ctx.strokeRect(676, 255, 13, 17);
  }

  ctx.fillStyle = '#8b594f';
  ctx.beginPath();
  ctx.moveTo(0, 318);
  ctx.lineTo(0, 290);
  ctx.lineTo(17, 290);
  ctx.lineTo(22, 319);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c37d66';
  ctx.beginPath();
  ctx.moveTo(0, 291);
  ctx.lineTo(9, 278);
  ctx.lineTo(21, 291);
  ctx.closePath();
  ctx.fill();

  ctx.globalAlpha = .32;
  for (const [x, width, color] of [[145, 16, '#ffd79c'], [315, 14, '#ffe0a6'], [483, 13, '#ffe4af'], [655, 15, '#f5cb91'], [824, 13, '#ffe2a0']]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 4, 369);
    ctx.lineTo(x + 5, 369);
    ctx.lineTo(x + width, 481);
    ctx.lineTo(x - width, 481);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 26; i++) {
    const x = (i * 137 + 43) % 980;
    const y = 350 + ((i * 53) % 160);
    const length = 8 + (i % 5) * 4;
    ctx.strokeStyle = i % 3 ? 'rgba(225, 237, 213, .32)' : 'rgba(255, 220, 165, .62)';
    ctx.lineWidth = i % 4 === 0 ? 1.6 : 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + length / 2, y - 2, x + length, y);
    ctx.stroke();
  }

  drawBoat(ctx, 359, 421, 1, has(active, 'sail') ? '#e5a078' : '#eff0da');
  drawBoat(ctx, 666, 450, .68, '#d99d7e', true);
  ctx.strokeStyle = 'rgba(238, 221, 193, .55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(288, 462);
  ctx.quadraticCurveTo(356, 473, 430, 461);
  ctx.moveTo(616, 476);
  ctx.quadraticCurveTo(673, 482, 723, 473);
  ctx.stroke();

  bird(ctx, 542, 184, .88, '#66747f');
  bird(ctx, 567, 169, .62, '#687784');
  if (!has(active, 'gull')) bird(ctx, 590, 179, .75, '#66747f');
  bird(ctx, 732, 153, .52, '#79818a');
  bird(ctx, 265, 172, .45, '#77808a');

  if (has(active, 'buoy')) {
    ellipse(ctx, 884, 447, 10, 4, 'rgba(30, 51, 65, .2)');
    ctx.fillStyle = '#c75d55';
    ctx.beginPath();
    ctx.moveTo(877, 441);
    ctx.lineTo(891, 441);
    ctx.lineTo(889, 456);
    ctx.quadraticCurveTo(884, 461, 879, 456);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f0d6ac';
    ctx.fillRect(879, 441, 10, 3);
    ctx.fillStyle = '#f3d9a7';
    ctx.fillRect(882, 436, 4, 6);
  }

  ctx.strokeStyle = '#594c4d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 467);
  ctx.lineTo(170, 467);
  ctx.moveTo(0, 475);
  ctx.lineTo(170, 475);
  ctx.stroke();
  for (const x of [18, 62, 105, 151]) {
    ctx.fillStyle = '#745247';
    ctx.fillRect(x - 7, 448, 14, 59);
    ctx.fillStyle = '#b67d60';
    ctx.beginPath();
    ctx.ellipse(x, 449, 8, 4, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,221,167,.45)';
    ctx.fillRect(x - 4, 454, 2, 29);
  }
  ctx.strokeStyle = '#ddc39c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(18, 456);
  ctx.quadraticCurveTo(40, 452, 62, 456);
  ctx.moveTo(62, 456);
  ctx.quadraticCurveTo(82, 452, 105, 456);
  ctx.moveTo(105, 456);
  ctx.quadraticCurveTo(128, 452, 151, 456);
  ctx.stroke();
  if (!has(active, 'dock')) {
    ctx.fillStyle = '#4c4a4b';
    ctx.fillRect(104, 430, 12, 16);
    ctx.fillStyle = '#f5d18e';
    ctx.fillRect(107, 433, 6, 9);
    ctx.fillStyle = 'rgba(244, 205, 132, .19)';
    ctx.beginPath();
    ctx.moveTo(107, 442);
    ctx.lineTo(113, 442);
    ctx.lineTo(121, 455);
    ctx.lineTo(99, 455);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(255, 237, 203, .08)';
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

const forestDifferences = [
  { id: 'tent', name: 'The left tent is a different color', x: 288, y: 378, radius: 42 },
  { id: 'owl', name: 'An owl is missing from the branch', x: 782, y: 208, radius: 34 },
  { id: 'lantern', name: 'The tent lantern is unlit', x: 699, y: 400, radius: 22 },
  { id: 'moon', name: 'A crater has appeared on the moon', x: 793, y: 82, radius: 39 },
  { id: 'firefly', name: 'A firefly has gone missing', x: 542, y: 262, radius: 29 },
  { id: 'mushroom', name: 'A mushroom has appeared', x: 153, y: 464, radius: 26 },
  { id: 'stringlight', name: 'One string light has changed color', x: 585, y: 151, radius: 20 },
  { id: 'backpack', name: 'The backpack has changed color', x: 428, y: 457, radius: 32 },
  { id: 'campfire', name: 'The campfire flame is smaller', x: 520, y: 397, radius: 40 },
];

function pine(ctx, x, base, height, color, width = height * .42) {
  ctx.fillStyle = '#493f49';
  ctx.fillRect(x - 4, base - height * .18, 8, height * .2);
  ctx.fillStyle = color;
  for (let tier = 0; tier < 4; tier++) {
    const top = base - height + tier * height * .19;
    const half = width * (tier + 1) / 4;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x - half, top + height * .29);
    ctx.quadraticCurveTo(x, top + height * .23, x + half, top + height * .29);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = tier % 2 ? 'rgba(144, 158, 118, .14)' : 'rgba(20, 33, 39, .13)';
    ctx.beginPath();
    ctx.moveTo(x, top + height * .08);
    ctx.lineTo(x + half * .7, top + height * .27);
    ctx.lineTo(x + half, top + height * .29);
    ctx.lineTo(x, top + height * .24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = color;
  }
}

function drawTent(ctx, x, y, width, height, color, lanternLit = false) {
  ctx.save();
  ctx.shadowColor = 'rgba(8, 17, 26, .38)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + height);
  ctx.lineTo(x + width * .46, y);
  ctx.lineTo(x + width, y + height);
  ctx.closePath();
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = 'rgba(22, 30, 34, .55)';
  ctx.beginPath();
  ctx.moveTo(x + width * .34, y + height);
  ctx.lineTo(x + width * .48, y + height * .47);
  ctx.lineTo(x + width * .63, y + height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(246, 224, 185, .36)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + width * .49, y + 6);
  ctx.lineTo(x + width * .49, y + height * .91);
  ctx.stroke();
  ctx.fillStyle = lanternLit ? '#ffe4a0' : '#705d55';
  ctx.fillRect(x + width * .425, y + height * .68, 11, 16);
  if (lanternLit) {
    const glow = ctx.createRadialGradient(x + width * .48, y + height * .76, 2, x + width * .48, y + height * .76, 48);
    glow.addColorStop(0, 'rgba(255, 218, 132, .48)');
    glow.addColorStop(1, 'rgba(255, 218, 132, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x + width * .48 - 49, y + height * .76 - 49, 98, 98);
    ctx.fillStyle = '#fff0bd';
    ctx.fillRect(x + width * .425, y + height * .68, 11, 16);
  }
  ctx.restore();
}

function drawForestOwl(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = '#725e57';
  ctx.beginPath();
  ctx.ellipse(x, y, 19, 24, -.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 16);
  ctx.lineTo(x - 18, y - 31);
  ctx.lineTo(x - 7, y - 23);
  ctx.moveTo(x + 16, y - 16);
  ctx.lineTo(x + 18, y - 31);
  ctx.lineTo(x + 7, y - 23);
  ctx.fill();
  for (const eyeX of [x - 8, x + 8]) {
    ellipse(ctx, eyeX, y - 4, 7, 8, '#e8d5a5');
    ellipse(ctx, eyeX, y - 4, 2.8, 4, '#24333b');
    ellipse(ctx, eyeX - 1, y - 6, 1, 1, '#fff0cf');
  }
  ctx.fillStyle = '#d69563';
  ctx.beginPath();
  ctx.moveTo(x, y + 2);
  ctx.lineTo(x - 4, y + 8);
  ctx.lineTo(x + 4, y + 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawForestCamp(ctx, active = new Set()) {
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = linear(ctx, 0, 0, 0, 560, [
    [0, '#29385d'], [.35, '#6d607b'], [.68, '#cb8a76'], [1, '#453f4c'],
  ]);
  ctx.fillRect(0, 0, W, H);
  const duskGlow = ctx.createRadialGradient(515, 320, 15, 515, 320, 390);
  duskGlow.addColorStop(0, 'rgba(244, 173, 115, .29)');
  duskGlow.addColorStop(1, 'rgba(238, 158, 122, 0)');
  ctx.fillStyle = duskGlow;
  ctx.fillRect(0, 0, W, 520);

  const moonGlow = ctx.createRadialGradient(793, 82, 12, 793, 82, 100);
  moonGlow.addColorStop(0, 'rgba(238, 224, 195, .23)');
  moonGlow.addColorStop(1, 'rgba(238, 224, 195, 0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(680, 0, 226, 200);
  ellipse(ctx, 793, 82, 39, 39, '#f2e7c9');
  ellipse(ctx, 780, 68, 8, 5, 'rgba(255,255,255,.4)');
  if (active.has('moon')) {
    ellipse(ctx, 804, 73, 4, 3, '#d6cdb5', .85);
    ellipse(ctx, 779, 94, 3, 2.4, '#d6cdb5', .7);
    ellipse(ctx, 812, 99, 2, 2, '#d6cdb5', .65);
  }
  for (const [x, y, r] of [[108, 76, 2], [207, 135, 1.5], [341, 66, 2], [422, 121, 1.5], [566, 74, 2], [649, 112, 1.5], [903, 147, 2], [951, 61, 1.5], [719, 49, 1.3]]) {
    ellipse(ctx, x, y, r, r, '#fff0cb', .82);
    ellipse(ctx, x, y, r * 3, r * 3, '#fff0cb', .12);
  }

  ctx.fillStyle = '#414456';
  ctx.beginPath();
  ctx.moveTo(0, 274);
  ctx.lineTo(0, 223);
  ctx.lineTo(117, 170);
  ctx.lineTo(218, 239);
  ctx.lineTo(337, 185);
  ctx.lineTo(466, 248);
  ctx.lineTo(603, 177);
  ctx.lineTo(735, 239);
  ctx.lineTo(872, 169);
  ctx.lineTo(1000, 230);
  ctx.lineTo(1000, 360);
  ctx.lineTo(0, 360);
  ctx.closePath();
  ctx.fill();
  for (const [x, b, h, color] of [
    [18, 370, 210, '#263c3c'], [99, 348, 168, '#30473f'], [190, 359, 203, '#263b39'],
    [291, 358, 177, '#35473e'], [410, 366, 210, '#293d3b'], [540, 360, 178, '#364841'],
    [665, 357, 196, '#293d3c'], [927, 360, 221, '#2b403d'], [986, 355, 177, '#3a4b41'],
  ]) pine(ctx, x, b, h, color);

  ctx.fillStyle = linear(ctx, 0, 330, 0, 560, [[0, '#b17d73'], [.18, '#7b6663'], [1, '#3f4a50']]);
  ctx.beginPath();
  ctx.moveTo(0, 349);
  ctx.quadraticCurveTo(195, 322, 367, 352);
  ctx.quadraticCurveTo(593, 386, 786, 344);
  ctx.quadraticCurveTo(919, 321, 1000, 347);
  ctx.lineTo(1000, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = linear(ctx, 0, 390, 0, 560, [[0, '#596e79'], [.35, '#465e6b'], [1, '#2e4556']]);
  ctx.beginPath();
  ctx.moveTo(0, 400);
  ctx.quadraticCurveTo(183, 388, 359, 404);
  ctx.quadraticCurveTo(601, 421, 809, 398);
  ctx.quadraticCurveTo(925, 386, 1000, 405);
  ctx.lineTo(1000, 495);
  ctx.quadraticCurveTo(798, 481, 583, 500);
  ctx.quadraticCurveTo(275, 516, 0, 488);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(241, 210, 174, .38)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 402);
  ctx.quadraticCurveTo(190, 391, 359, 406);
  ctx.quadraticCurveTo(610, 423, 809, 400);
  ctx.quadraticCurveTo(929, 389, 1000, 407);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(213, 192, 176, .28)';
  for (let i = 0; i < 13; i++) {
    const x = 33 + i * 77;
    const y = 437 + i % 3 * 13;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 22, y - 2, x + 42, y + 1);
    ctx.stroke();
  }

  for (const [x, b, h, color] of [
    [42, 425, 239, '#1e3437'], [158, 426, 222, '#263d3c'], [247, 414, 191, '#34473f'],
    [753, 421, 209, '#29403d'], [871, 422, 242, '#203738'], [968, 424, 227, '#2d433e'],
  ]) pine(ctx, x, b, h, color);

  // The crossing bough and its little string of warm evening bulbs.
  ctx.strokeStyle = '#463e3d';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(191, 131);
  ctx.quadraticCurveTo(440, 178, 802, 125);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(194, 162, 124, .62)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(227, 151);
  ctx.quadraticCurveTo(487, 193, 768, 145);
  ctx.stroke();
  for (const [index, x] of [275, 355, 440, 523, 585, 666, 736].entries()) {
    const y = 165 - Math.sin((x - 227) / 541 * Math.PI) * 15;
    ctx.strokeStyle = '#54443f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 3);
    ctx.lineTo(x, y + 5);
    ctx.stroke();
    const bulbColor = active.has('stringlight') && index === 4 ? '#b9dbff' : '#ffd78e';
    ellipse(ctx, x, y + 8, 5, 6, bulbColor);
    const bulbGlow = ctx.createRadialGradient(x, y + 8, 1, x, y + 8, 23);
    bulbGlow.addColorStop(0, active.has('stringlight') && index === 4 ? 'rgba(139,191,255,.48)' : 'rgba(255,204,120,.32)');
    bulbGlow.addColorStop(1, 'rgba(255,204,120,0)');
    ctx.fillStyle = bulbGlow;
    ctx.fillRect(x - 24, y - 16, 48, 48);
  }

  // A forked old branch gives the owl a clear silhouette against the sky.
  ctx.strokeStyle = '#4c423e';
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(686, 222);
  ctx.quadraticCurveTo(801, 191, 956, 224);
  ctx.moveTo(851, 211);
  ctx.quadraticCurveTo(879, 188, 891, 161);
  ctx.stroke();
  if (!active.has('owl')) drawForestOwl(ctx, 782, 205);

  drawTent(ctx, 220, 324, 139, 112, active.has('tent') ? '#bc7968' : '#73806c', true);
  drawTent(ctx, 647, 334, 121, 97, '#b07867', !active.has('lantern'));

  // Camp furniture and forest-floor details.
  ctx.fillStyle = '#5d4942';
  ctx.beginPath();
  ctx.ellipse(452, 454, 35, 10, -.15, 0, Math.PI * 2);
  ctx.ellipse(571, 454, 31, 9, .18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a86d4f';
  ctx.beginPath();
  ctx.ellipse(511, 423, 55, active.has('campfire') ? 19 : 32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#efad64';
  ctx.beginPath();
  ctx.moveTo(479, 426);
  ctx.quadraticCurveTo(465, 395, 494, 373);
  ctx.quadraticCurveTo(487, 399, 510, 386);
  ctx.quadraticCurveTo(507, 360, 526, 348);
  ctx.quadraticCurveTo(545, 376, 535, 394);
  ctx.quadraticCurveTo(557, 386, 552, 414);
  ctx.quadraticCurveTo(545, 433, 511, 435);
  ctx.closePath();
  if (active.has('campfire')) {
    ctx.save();
    ctx.translate(511, 413);
    ctx.scale(.68, .68);
    ctx.translate(-511, -413);
    ctx.fill();
    ctx.restore();
  } else ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.moveTo(499, 423);
  ctx.quadraticCurveTo(491, 403, 511, 391);
  ctx.quadraticCurveTo(509, 409, 525, 400);
  ctx.quadraticCurveTo(533, 419, 514, 429);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#765246';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(478, 447);
  ctx.lineTo(540, 432);
  ctx.moveTo(484, 431);
  ctx.lineTo(541, 451);
  ctx.stroke();
  ctx.strokeStyle = '#bd8060';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(490, 444);
  ctx.lineTo(533, 434);
  ctx.moveTo(494, 434);
  ctx.lineTo(534, 448);
  ctx.stroke();
  for (const [x, y, r] of [[445, 433, 12], [568, 434, 14], [455, 462, 10], [559, 464, 11]]) {
    ellipse(ctx, x, y, r, r * .72, '#78736a');
    ellipse(ctx, x - 3, y - 3, r * .35, r * .18, '#a59b87', .7);
  }
  for (const [x, y] of [[480, 346], [533, 330], [546, 355], [492, 327], [521, 316]]) {
    ctx.strokeStyle = 'rgba(255, 205, 132, .85)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y + 4);
    ctx.lineTo(x + Math.sin(x) * 4, y - 6);
    ctx.stroke();
    ellipse(ctx, x, y, 2, 3, '#ffe4a4');
  }

  // Mushrooms, mug, and the camper's canvas pack.
  for (const [x, y, size] of [[153, 464, 1], [184, 478, .72]]) {
    ctx.fillStyle = '#e2d4b8';
    ctx.fillRect(x - 3 * size, y - 1 * size, 6 * size, 12 * size);
    if (active.has('mushroom') && x === 153) {
      ctx.fillStyle = '#b95f5e';
      ctx.beginPath();
      ctx.ellipse(x, y, 12 * size, 7 * size, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      for (const dotX of [-5, 3, 7]) ellipse(ctx, x + dotX * size, y - 4 * size, 1.3, 1.2, '#f5d9bb');
    } else if (x === 184) {
      ctx.fillStyle = '#b95f5e';
      ctx.beginPath();
      ctx.ellipse(x, y, 9 * size, 6 * size, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = active.has('backpack') ? '#a64f52' : '#586f65';
  ctx.beginPath();
  ctx.roundRect(397, 425, 51, 61, 11);
  ctx.fill();
  ctx.fillStyle = 'rgba(232, 210, 176, .62)';
  ctx.beginPath();
  ctx.roundRect(407, 438, 31, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#d2b185';
  ctx.fillRect(412, 430, 20, 5);
  ctx.strokeStyle = '#bf9d73';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(404, 435);
  ctx.quadraticCurveTo(421, 418, 440, 435);
  ctx.stroke();
  ctx.fillStyle = '#d2c3a5';
  ctx.beginPath();
  ctx.roundRect(594, 433, 26, 22, 3);
  ctx.fill();
  ctx.strokeStyle = '#dfd1b3';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(622, 443, 7, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ellipse(ctx, 606, 438, 8, 2, '#9d614d', .8);

  const fireflies = [[542, 262], [599, 284], [625, 249], [389, 292], [698, 303], [313, 272]];
  for (const [index, [x, y]] of fireflies.entries()) {
    if (active.has('firefly') && index === 0) continue;
    const glow = ctx.createRadialGradient(x, y, 1, x, y, 16);
    glow.addColorStop(0, 'rgba(255,228,129,.45)');
    glow.addColorStop(1, 'rgba(255,228,129,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 17, y - 17, 34, 34);
    ellipse(ctx, x, y, 2.2, 2.2, '#ffed9a');
  }
  ctx.restore();
}

const marketDifferences = [
  { id: 'awning', name: 'The awning stripe is a different color', x: 285, y: 246, radius: 29 },
  { id: 'lantern', name: 'A paper lantern is missing', x: 562, y: 205, radius: 27 },
  { id: 'cat', name: 'A cat has left its crate', x: 800, y: 384, radius: 37 },
  { id: 'fruit', name: 'The fruit in the crate is green', x: 248, y: 389, radius: 28 },
  { id: 'banner', name: 'The banner symbol has changed', x: 452, y: 163, radius: 24 },
  { id: 'window', name: 'A shop window has gone dark', x: 853, y: 312, radius: 28 },
  { id: 'steam', name: 'The noodle cart steam curls differently', x: 638, y: 294, radius: 28 },
  { id: 'flag', name: 'The little flag has changed color', x: 142, y: 190, radius: 25 },
  { id: 'moon', name: 'The moon is smaller', x: 875, y: 81, radius: 34 },
  { id: 'crate', name: 'A fruit crate has appeared', x: 927, y: 432, radius: 30 },
];

function drawMarketStall(ctx, x, y, width, awningColor, active, isLeft = false) {
  const height = 184;
  ctx.save();
  ctx.shadowColor = 'rgba(5, 12, 24, .38)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 7;
  ctx.fillStyle = isLeft ? '#7b5260' : '#77594f';
  ctx.fillRect(x + 7, y + 42, width - 14, height - 42);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#302d3e';
  ctx.fillRect(x + 21, y + 62, width - 42, height - 72);
  ctx.fillStyle = 'rgba(255, 190, 121, .18)';
  ctx.fillRect(x + 27, y + 70, width - 54, height - 87);
  ctx.fillStyle = '#9b6b57';
  ctx.fillRect(x - 4, y + 34, width + 8, 12);
  const stripeCount = 8;
  const stripeWidth = width / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? (active.has('awning') && isLeft && i % 4 === 0 ? '#f0d486' : awningColor) : '#e8d2b3';
    ctx.beginPath();
    ctx.moveTo(x + i * stripeWidth, y + 3);
    ctx.lineTo(x + (i + 1) * stripeWidth, y + 3);
    ctx.lineTo(x + (i + 1) * stripeWidth - 4, y + 43);
    ctx.quadraticCurveTo(x + (i + .5) * stripeWidth, y + 55, x + i * stripeWidth + 4, y + 43);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255, 226, 173, .7)';
  ctx.fillRect(x + 12, y + 49, width - 24, 2);
  ctx.restore();
}

function drawLantern(ctx, x, y, color, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#483c4a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(0, -11);
  ctx.stroke();
  const glow = ctx.createRadialGradient(0, 1, 2, 0, 1, 43);
  glow.addColorStop(0, 'rgba(255, 187, 105, .43)');
  glow.addColorStop(1, 'rgba(255, 187, 105, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-45, -42, 90, 90);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-13, -11);
  ctx.quadraticCurveTo(-17, 2, -11, 16);
  ctx.quadraticCurveTo(0, 23, 11, 16);
  ctx.quadraticCurveTo(17, 2, 13, -11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 234, 178, .75)';
  ctx.fillRect(-2, -7, 4, 24);
  ctx.strokeStyle = '#e8bd7c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-13, -10);
  ctx.lineTo(13, -10);
  ctx.moveTo(-11, 16);
  ctx.lineTo(11, 16);
  ctx.stroke();
  ctx.restore();
}

function drawCrate(ctx, x, y, width, height, fruitColor, filled = true) {
  ctx.fillStyle = '#8d624c';
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = 'rgba(224, 177, 123, .65)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 2, y + 2, width - 4, height - 4);
  ctx.beginPath();
  ctx.moveTo(x + 3, y + height * .36);
  ctx.lineTo(x + width - 3, y + height * .36);
  ctx.moveTo(x + 3, y + height * .69);
  ctx.lineTo(x + width - 3, y + height * .69);
  ctx.stroke();
  if (filled) {
    const colors = [fruitColor, '#e8ad66', '#bb6558', '#f0c174', '#cc765b'];
    for (let i = 0; i < 5; i++) {
      const fx = x + 9 + (i % 3) * ((width - 18) / 3);
      const fy = y - 2 - (i > 2 ? 0 : 7);
      ellipse(ctx, fx, fy, 7, 8, colors[i]);
      ctx.strokeStyle = 'rgba(72, 81, 52, .75)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(fx, fy - 7);
      ctx.lineTo(fx + 1, fy - 10);
      ctx.stroke();
      ellipse(ctx, fx + 3, fy - 8, 3, 1.5, '#8eaa6b');
    }
  }
}

function drawMarketCat(ctx, x, y) {
  ctx.fillStyle = '#292a39';
  ctx.beginPath();
  ctx.ellipse(x, y, 27, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 21, y - 8);
  ctx.lineTo(x - 20, y - 28);
  ctx.lineTo(x - 7, y - 18);
  ctx.lineTo(x + 8, y - 18);
  ctx.lineTo(x + 22, y - 29);
  ctx.lineTo(x + 23, y - 7);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, x - 10, y - 12, 2.5, 3, '#f5cf82');
  ellipse(ctx, x + 10, y - 12, 2.5, 3, '#f5cf82');
  ctx.strokeStyle = '#343042';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 20, y + 3);
  ctx.quadraticCurveTo(x + 38, y - 10, x + 34, y - 25);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(225, 203, 164, .45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 20, y + 12);
  ctx.lineTo(x - 6, y + 15);
  ctx.moveTo(x + 9, y + 14);
  ctx.lineTo(x + 22, y + 12);
  ctx.stroke();
}

export function drawNightMarket(ctx, active = new Set()) {
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = linear(ctx, 0, 0, 0, 560, [[0, '#1b294e'], [.47, '#35415e'], [.76, '#695066'], [1, '#373744']]);
  ctx.fillRect(0, 0, W, H);
  const moonGlow = ctx.createRadialGradient(875, 80, 10, 875, 80, 125);
  moonGlow.addColorStop(0, 'rgba(237, 220, 190, .2)');
  moonGlow.addColorStop(1, 'rgba(237, 220, 190, 0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(730, 0, 290, 240);
  const moonRadius = active.has('moon') ? 22 : 34;
  ellipse(ctx, 875, 81, moonRadius, moonRadius, '#f0e2c4');
  ellipse(ctx, 865, 70, 8, 5, 'rgba(255,255,255,.38)');
  for (const [x, y, r] of [[73, 74, 2], [149, 118, 1.6], [258, 49, 1.5], [344, 99, 2], [433, 53, 1.6], [594, 72, 2], [689, 45, 1.4], [955, 128, 1.8], [774, 139, 1.4], [522, 123, 1.2]]) {
    ellipse(ctx, x, y, r, r, '#f5e7c8', .9);
    ellipse(ctx, x, y, r * 3, r * 3, '#f5e7c8', .11);
  }
  ctx.fillStyle = '#29364d';
  ctx.beginPath();
  ctx.moveTo(0, 228);
  ctx.lineTo(0, 188);
  ctx.lineTo(105, 165);
  ctx.lineTo(226, 203);
  ctx.lineTo(352, 155);
  ctx.lineTo(487, 207);
  ctx.lineTo(641, 167);
  ctx.lineTo(776, 207);
  ctx.lineTo(899, 159);
  ctx.lineTo(1000, 195);
  ctx.lineTo(1000, 371);
  ctx.lineTo(0, 371);
  ctx.closePath();
  ctx.fill();
  // A quiet line of roof silhouettes, chimney pots, and distant lit windows.
  for (const [x, y, w, h] of [[0, 222, 113, 142], [82, 248, 123, 115], [758, 233, 122, 129], [875, 214, 125, 152]]) {
    ctx.fillStyle = '#334054';
    ctx.fillRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 9, y + 3);
    ctx.lineTo(x + w * .5, y - 34);
    ctx.lineTo(x + w + 9, y + 3);
    ctx.closePath();
    ctx.fill();
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
      ctx.fillStyle = 'rgba(255, 194, 127, .35)';
      ctx.fillRect(x + 16 + c * 42, y + 25 + r * 35, 13, 17);
    }
  }

  // The old lane opens into a broad cobbled foreground.
  ctx.fillStyle = linear(ctx, 0, 337, 0, 560, [[0, '#7b6260'], [.32, '#60505a'], [1, '#373845']]);
  ctx.beginPath();
  ctx.moveTo(0, 338);
  ctx.quadraticCurveTo(500, 324, 1000, 339);
  ctx.lineTo(1000, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();
  const paving = ['rgba(220,193,162,.16)', 'rgba(38,41,54,.24)', 'rgba(244,198,147,.14)'];
  for (let row = 0; row < 7; row++) {
    const y = 359 + row * row * 4.1;
    const tileW = 40 + row * 7;
    const offset = row % 2 ? -tileW / 2 : 0;
    ctx.strokeStyle = paving[row % paving.length];
    ctx.lineWidth = 2;
    for (let x = offset; x < 1040; x += tileW) {
      ctx.beginPath();
      ctx.moveTo(x + (row * 3 % 9), y);
      ctx.quadraticCurveTo(x + tileW / 2, y - 3, x + tileW, y + 1);
      ctx.stroke();
    }
  }

  drawMarketStall(ctx, 143, 201, 231, '#b96565', active, true);
  drawMarketStall(ctx, 393, 186, 239, '#527d91', active);
  drawMarketStall(ctx, 650, 201, 216, '#a87355', active);
  // Stall names and little pane dividers give the market its own character.
  ctx.fillStyle = '#e7cc9d';
  ctx.font = '12px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('MORI · FRUIT', 258, 278);
  ctx.fillText('NIGHT BOWL', 512, 264);
  ctx.fillText('LANTERN & TEA', 758, 278);
  ctx.textAlign = 'start';
  ctx.strokeStyle = 'rgba(231, 195, 145, .48)';
  ctx.lineWidth = 3;
  for (const x of [180, 214, 303, 431, 468, 551, 692, 724, 800]) {
    ctx.beginPath();
    ctx.moveTo(x, 281);
    ctx.lineTo(x, 362);
    ctx.stroke();
  }
  const windowGlow = ctx.createRadialGradient(852, 311, 7, 852, 311, 88);
  windowGlow.addColorStop(0, active.has('window') ? 'rgba(245,179,119,.04)' : 'rgba(255,193,116,.27)');
  windowGlow.addColorStop(1, 'rgba(255,193,116,0)');
  ctx.fillStyle = windowGlow;
  ctx.fillRect(760, 220, 185, 184);
  ctx.fillStyle = active.has('window') ? '#3d3945' : '#e7ae72';
  ctx.fillRect(838, 292, 29, 42);
  ctx.strokeStyle = '#5b4650';
  ctx.lineWidth = 3;
  ctx.strokeRect(838, 292, 29, 42);
  ctx.beginPath();
  ctx.moveTo(852, 293);
  ctx.lineTo(852, 334);
  ctx.moveTo(839, 313);
  ctx.lineTo(866, 313);
  ctx.stroke();
  if (!active.has('window')) {
    ctx.fillStyle = 'rgba(255,237,192,.65)';
    ctx.fillRect(842, 296, 7, 13);
  }

  // Paper banners, tails, and the tiny festival pennant over the alley.
  ctx.strokeStyle = '#4b4050';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(98, 144);
  ctx.quadraticCurveTo(323, 178, 532, 137);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const x = 140 + i * 49;
    const y = 151 - Math.sin(i / 7 * Math.PI) * 13;
    ctx.fillStyle = ['#d77863', '#e4bd7d', '#87a28d', '#a97a9b'][i % 4];
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 33, y + 4);
    ctx.lineTo(x + 17, y + 29);
    ctx.closePath();
    ctx.fill();
    if (i === 6) {
      ctx.fillStyle = '#f6dfb4';
      ctx.font = '12px Georgia';
      ctx.textAlign = 'center';
      ctx.fillText(active.has('banner') ? '✦' : '花', x + 17, y + 18);
    }
  }
  ctx.textAlign = 'start';
  ctx.strokeStyle = '#50424a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(109, 178);
  ctx.lineTo(109, 218);
  ctx.stroke();
  ctx.fillStyle = active.has('flag') ? '#7fb5a4' : '#df8b70';
  ctx.beginPath();
  ctx.moveTo(111, 180);
  ctx.lineTo(145, 189);
  ctx.lineTo(111, 198);
  ctx.closePath();
  ctx.fill();

  // Warm lanterns hang at different heights below each eave.
  drawLantern(ctx, 210, 211, '#d98769', .8);
  if (!active.has('lantern')) drawLantern(ctx, 562, 205, '#d68a69', .87);
  drawLantern(ctx, 742, 214, '#deaa72', .78);
  drawLantern(ctx, 917, 190, '#d98669', .92);

  // Noodle cart, enamel bowl, and drifting curls of steam.
  ctx.fillStyle = '#4b4650';
  ctx.fillRect(567, 316, 134, 60);
  ctx.fillStyle = '#9a594f';
  ctx.fillRect(559, 311, 151, 15);
  ctx.fillStyle = '#d1b58d';
  ctx.fillRect(576, 332, 116, 5);
  ctx.fillStyle = '#332f40';
  ctx.beginPath();
  ctx.arc(593, 381, 10, 0, Math.PI * 2);
  ctx.arc(676, 381, 10, 0, Math.PI * 2);
  ctx.fill();
  ellipse(ctx, 629, 310, 24, 9, '#e2c99e');
  ellipse(ctx, 629, 309, 18, 5, '#c48158');
  ctx.strokeStyle = '#ecd3a7';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const x = 616 + i * 13;
    ctx.beginPath();
    if (active.has('steam') && i === 1) {
      ctx.moveTo(x, 295);
      ctx.bezierCurveTo(x - 14, 286, x + 14, 278, x, 266);
    } else {
      ctx.moveTo(x, 298);
      ctx.bezierCurveTo(x - 9, 287, x + 10, 278, x + 2, 267);
    }
    ctx.stroke();
  }

  drawCrate(ctx, 189, 384, 74, 49, active.has('fruit') ? '#82a477' : '#d66855');
  drawCrate(ctx, 274, 398, 67, 43, '#d87852');
  if (active.has('crate')) drawCrate(ctx, 892, 428, 68, 52, '#d97054');
  drawCrate(ctx, 879, 472, 87, 52, '#ce8050', false);
  if (!active.has('cat')) drawMarketCat(ctx, 800, 390);
  drawCrate(ctx, 764, 401, 75, 50, '#d09b5f', false);

  // Pools of painted lantern light span the old cobbles.
  for (const [x, width] of [[210, 62], [562, 72], [742, 66], [917, 83]]) {
    ctx.fillStyle = 'rgba(248, 185, 116, .11)';
    ctx.beginPath();
    ctx.moveTo(x - 12, 365);
    ctx.lineTo(x + 12, 365);
    ctx.lineTo(x + width, 560);
    ctx.lineTo(x - width, 560);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export const LEVELS = [
  {
    id: 'harbor-at-dawn',
    name: 'Harbor at Dawn',
    duration: 240,
    hints: 3,
    available: true,
    differences,
    draw: drawHarbor,
  },
  {
    id: 'forest-camp-at-dusk',
    name: 'Forest Camp at Dusk',
    duration: 270,
    hints: 3,
    available: true,
    differences: forestDifferences,
    draw: drawForestCamp,
  },
  {
    id: 'night-market',
    name: 'Night Market',
    duration: 300,
    hints: 3,
    available: true,
    differences: marketDifferences,
    draw: drawNightMarket,
  },
];

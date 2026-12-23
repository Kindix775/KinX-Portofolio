import * as THREE from 'three';

function configureRepeat(tex: THREE.CanvasTexture, rx: number, ry: number) {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createWoodFloorTextures(isNight: boolean) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  colorCanvas.width = bumpCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;
  const bCtx = bumpCanvas.getContext('2d')!;

  const plankCount = 8;
  const plankH = size / plankCount;

  for (let i = 0; i < plankCount; i++) {
    const y = i * plankH;
    // Slight natural wood hue variation per plank
    const shade = (i * 37) % 18;
    const baseR = (isNight ? 58 : 162) + shade;
    const baseG = (isNight ? 42 : 122) + Math.floor(shade * 0.75);
    const baseB = (isNight ? 32 : 88) + Math.floor(shade * 0.5);

    cCtx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
    cCtx.fillRect(0, y, size, plankH);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, y, size, plankH);

    // Fine wood grain fibers
    for (let g = 0; g < 36; g++) {
      const gy = y + (g / 36) * plankH;
      const alpha = 0.04 + ((g * 13 + i * 7) % 10) * 0.012;
      cCtx.fillStyle = g % 2 === 0 ? `rgba(25,14,6,${alpha})` : `rgba(255,230,195,${alpha * 0.6})`;
      cCtx.fillRect(0, gy, size, 1.5);

      bCtx.fillStyle = g % 2 === 0 ? 'rgba(60,60,60,0.35)' : 'rgba(180,180,180,0.25)';
      bCtx.fillRect(0, gy, size, 1.5);
    }

    // Plank horizontal seam
    cCtx.fillStyle = isNight ? 'rgba(10,8,6,0.75)' : 'rgba(65,42,24,0.45)';
    cCtx.fillRect(0, y, size, 2);
    bCtx.fillStyle = '#101010';
    bCtx.fillRect(0, y, size, 2.5);

    // Staggered vertical plank joint
    const jointX = ((i * 193 + 80) % (size - 80)) + 40;
    cCtx.fillRect(jointX, y, 2, plankH);
    bCtx.fillRect(jointX, y, 2.5, plankH);
  }

  const map = configureRepeat(new THREE.CanvasTexture(colorCanvas), 2.5, 2.5);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = configureRepeat(new THREE.CanvasTexture(bumpCanvas), 2.5, 2.5);
  return { map, bumpMap };
}

export function createWalnutTextures() {
  const size = 512;
  const cCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  cCanvas.width = bCanvas.width = size;
  cCanvas.height = bCanvas.height = size;
  const cCtx = cCanvas.getContext('2d')!;
  const bCtx = bCanvas.getContext('2d')!;

  const grad = cCtx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#5a3a24');
  grad.addColorStop(0.5, '#6d472c');
  grad.addColorStop(1, '#4c2f1c');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 160; i++) {
    const y = (i / 160) * size;
    cCtx.strokeStyle = i % 3 === 0 ? 'rgba(28,15,8,0.22)' : 'rgba(145,98,62,0.14)';
    cCtx.lineWidth = 1 + (i % 3);
    cCtx.beginPath();
    for (let x = 0; x <= size; x += 32) {
      const wave = Math.sin(x * 0.015 + i * 0.35) * 3.5;
      if (x === 0) cCtx.moveTo(x, y + wave);
      else cCtx.lineTo(x, y + wave);
    }
    cCtx.stroke();

    bCtx.strokeStyle = i % 2 === 0 ? 'rgba(40,40,40,0.35)' : 'rgba(170,170,170,0.2)';
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(size, y + Math.sin(i) * 2);
    bCtx.stroke();
  }

  const map = configureRepeat(new THREE.CanvasTexture(cCanvas), 1.5, 1);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = configureRepeat(new THREE.CanvasTexture(bCanvas), 1.5, 1);
  return { map, bumpMap };
}

export function createPlasterBumpTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = 120 + Math.floor(Math.random() * 26);
    img.data[i] = n;
    img.data[i + 1] = n;
    img.data[i + 2] = n;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return configureRepeat(new THREE.CanvasTexture(canvas), 4, 4);
}

export function createRugTextures(isNight: boolean) {
  const size = 256;
  const cCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  cCanvas.width = bCanvas.width = size;
  cCanvas.height = bCanvas.height = size;
  const cCtx = cCanvas.getContext('2d')!;
  const bCtx = bCanvas.getContext('2d')!;

  cCtx.fillStyle = isNight ? '#1b263b' : '#dce6f2';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#777777';
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 6) {
    for (let x = 0; x < size; x += 12) {
      const offset = (y / 6) % 2 === 0 ? 0 : 6;
      cCtx.fillStyle = isNight ? 'rgba(56, 189, 248, 0.08)' : 'rgba(30, 64, 175, 0.08)';
      cCtx.fillRect(x + offset, y, 8, 3);
      bCtx.fillStyle = '#c8c8c8';
      bCtx.fillRect(x + offset, y, 8, 3);
    }
  }

  const map = configureRepeat(new THREE.CanvasTexture(cCanvas), 6, 6);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = configureRepeat(new THREE.CanvasTexture(bCanvas), 6, 6);
  return { map, bumpMap };
}

export function createCorkTextures() {
  const size = 256;
  const cCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  cCanvas.width = bCanvas.width = size;
  cCanvas.height = bCanvas.height = size;
  const cCtx = cCanvas.getContext('2d')!;
  const bCtx = bCanvas.getContext('2d')!;

  cCtx.fillStyle = '#b98b5b';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 900; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 1 + Math.random() * 3;
    cCtx.fillStyle = i % 2 === 0 ? 'rgba(85,52,26,0.28)' : 'rgba(235,204,162,0.26)';
    cCtx.fillRect(x, y, r, r);
    bCtx.fillStyle = i % 2 === 0 ? '#404040' : '#c0c0c0';
    bCtx.fillRect(x, y, r, r);
  }

  const map = configureRepeat(new THREE.CanvasTexture(cCanvas), 2, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = configureRepeat(new THREE.CanvasTexture(bCanvas), 2, 2);
  return { map, bumpMap };
}

export function createPcbTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  // Dark emerald solder mask
  ctx.fillStyle = '#0c4a2b';
  ctx.fillRect(0, 0, 512, 384);

  // Copper traces
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 3;
  for (let i = 0; i < 24; i++) {
    ctx.beginPath();
    ctx.moveTo(20 + i * 20, 20);
    ctx.lineTo(20 + i * 20, 140 + (i % 4) * 30);
    ctx.lineTo(140 + i * 14, 240);
    ctx.lineTo(140 + i * 14, 360);
    ctx.stroke();
  }

  // Gold GPIO pins row
  for (let i = 0; i < 20; i++) {
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.arc(36 + i * 22, 36, 6, 0, Math.PI * 2);
    ctx.arc(36 + i * 22, 60, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(36 + i * 22, 36, 2.5, 0, Math.PI * 2);
    ctx.arc(36 + i * 22, 60, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Silkscreen markings
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2;
  ctx.strokeRect(180, 125, 140, 140);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('ESP32 / RPi', 194, 200);
  ctx.font = '12px monospace';
  ctx.fillText('KINDI LAB · MQTT/LoRa', 28, 355);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createSolarCellTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0b1e59';
  ctx.fillRect(0, 0, 512, 384);

  const cols = 6;
  const rows = 4;
  const cw = 512 / cols;
  const ch = 384 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw;
      const y = r * ch;
      const g = ctx.createLinearGradient(x, y, x + cw, y + ch);
      g.addColorStop(0, '#102a78');
      g.addColorStop(1, '#091845');
      ctx.fillStyle = g;
      ctx.fillRect(x + 3, y + 3, cw - 6, ch - 6);

      // Fine silver fingers
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.25)';
      ctx.lineWidth = 1;
      for (let f = 1; f < 6; f++) {
        ctx.beginPath();
        ctx.moveTo(x + 4, y + (f / 6) * ch);
        ctx.lineTo(x + cw - 4, y + (f / 6) * ch);
        ctx.stroke();
      }
      // Vertical silver busbars
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x + cw * 0.33, y + 3);
      ctx.lineTo(x + cw * 0.33, y + ch - 3);
      ctx.moveTo(x + cw * 0.66, y + 3);
      ctx.lineTo(x + cw * 0.66, y + ch - 3);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createScreenTexture(
  variant: 'ultrawide' | 'verticalCode' | 'oscilloscope' | 'poster' | 'phone'
) {
  const canvas = document.createElement('canvas');
  if (variant === 'ultrawide') {
    canvas.width = 1024;
    canvas.height = 512;
  } else if (variant === 'verticalCode') {
    canvas.width = 512;
    canvas.height = 768;
  } else if (variant === 'phone') {
    canvas.width = 256;
    canvas.height = 512;
  } else {
    canvas.width = 768;
    canvas.height = 512;
  }

  const ctx = canvas.getContext('2d')!;

  if (variant === 'ultrawide') {
    const bg = ctx.createLinearGradient(0, 0, 1024, 512);
    bg.addColorStop(0, '#040b18');
    bg.addColorStop(1, '#0c1c36');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 512);

    // Top bar
    ctx.fillStyle = '#0f2344';
    ctx.fillRect(0, 0, 1024, 48);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('KINDI.STUDIO // INSPIRA IoT + RADAR-LiDAR FUSION TELEMETRY', 24, 31);

    ['#22c55e', '#38bdf8', '#f59e0b'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(940 + i * 24, 24, 7, 0, Math.PI * 2);
      ctx.fill();
    });

    // Left Polar Radar Plot
    ctx.fillStyle = 'rgba(12, 28, 56, 0.85)';
    ctx.fillRect(24, 72, 310, 412);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 72, 310, 412);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('RADAR + LiDAR EARLY FUSION', 44, 102);

    const cx = 179;
    const cy = 278;
    [45, 85, 120].forEach((r) => {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    // Radar sweep cone
    const sweep = ctx.createRadialGradient(cx, cy, 5, cx, cy, 120);
    sweep.addColorStop(0, 'rgba(34, 211, 238, 0.55)');
    sweep.addColorStop(1, 'rgba(34, 211, 238, 0.04)');
    ctx.fillStyle = sweep;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 120, -0.9, -0.15);
    ctx.closePath();
    ctx.fill();

    // Detected object blips
    [
      [cx + 42, cy - 55, '#34d399'],
      [cx - 60, cy + 32, '#38bdf8'],
      [cx + 75, cy + 18, '#fbbf24'],
    ].forEach(([bx, by, col]) => {
      ctx.fillStyle = col as string;
      ctx.beginPath();
      ctx.arc(bx as number, by as number, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('F1-SCORE: 0.9533 (TH 0.6)', 54, 456);

    // Right Top KPI Cards
    const kpis = [
      { x: 356, label: 'INSPIRA FUZZY', val: 'TOP 2 ITCC', col: '#38bdf8' },
      { x: 576, label: 'MQTT QoS 1', val: '12.4 ms', col: '#34d399' },
      { x: 796, label: 'LoRa NETWORK', val: '3/3 NODES', col: '#fbbf24' },
    ];
    kpis.forEach((k) => {
      ctx.fillStyle = 'rgba(15, 35, 68, 0.8)';
      ctx.fillRect(k.x, 72, 204, 110);
      ctx.strokeStyle = k.col;
      ctx.lineWidth = 2;
      ctx.strokeRect(k.x, 72, 204, 110);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(k.label, k.x + 16, 104);
      ctx.fillStyle = k.col;
      ctx.font = 'bold 26px monospace';
      ctx.fillText(k.val, k.x + 16, 152);
    });

    // Right Bottom PPG / Telemetry Waveform
    ctx.fillStyle = 'rgba(12, 28, 56, 0.85)';
    ctx.fillRect(356, 206, 644, 278);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.strokeRect(356, 206, 644, 278);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('ZEN ORB PPG HEART RATE & BMP280 LIVE STREAM', 378, 236);

    ctx.strokeStyle = 'rgba(148,163,184,0.12)';
    for (let y = 264; y < 470; y += 40) {
      ctx.beginPath();
      ctx.moveTo(372, y);
      ctx.lineTo(984, y);
      ctx.stroke();
    }

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (let x = 376; x <= 980; x += 6) {
      const t = (x - 376) * 0.036;
      const y = 360 - Math.sin(t) * 44 - Math.sin(t * 2.8) * 20;
      if (x === 376) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 376; x <= 980; x += 6) {
      const t = (x - 376) * 0.025;
      const y = 408 - Math.cos(t) * 26;
      if (x === 376) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else if (variant === 'verticalCode') {
    ctx.fillStyle = '#090f1d';
    ctx.fillRect(0, 0, 512, 768);
    ctx.fillStyle = '#152036';
    ctx.fillRect(0, 0, 512, 42);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('fusion_cnnlstm.py  ·  inspira_fuzzy.cpp', 18, 26);

    const code = [
      ['#c084fc', 'import torch, torch.nn as nn'],
      ['#c084fc', 'import pandas as pd, matplotlib'],
      ['#64748b', ''],
      ['#38bdf8', 'class RadarLidarFusion(nn.Module):'],
      ['#94a3b8', '  def __init__(self):'],
      ['#34d399', '    super().__init__()'],
      ['#34d399', '    self.cnn = ConvEncoder(in_ch=6)'],
      ['#34d399', '    self.lstm = nn.LSTM(128, 64)'],
      ['#64748b', ''],
      ['#94a3b8', '  def forward(self, radar, lidar):'],
      ['#fbbf24', '    x = torch.cat([radar, lidar], 1)'],
      ['#38bdf8', '    feat = self.cnn(x)'],
      ['#38bdf8', '    out, _ = self.lstm(feat)'],
      ['#f472b6', '    return self.head(out) # 0.9533'],
      ['#64748b', ''],
      ['#94a3b8', '// ESP32 LoRa 3-Node Alarm Sync'],
      ['#34d399', 'void onTrigger(uint8_t nodeId) {'],
      ['#38bdf8', '  LoRa.beginPacket();'],
      ['#fbbf24', '  LoRa.print("ALARM_ALL_SYNC");'],
      ['#38bdf8', '  LoRa.endPacket();'],
      ['#34d399', '}'],
    ];
    ctx.font = '16px monospace';
    code.forEach(([col, line], idx) => {
      ctx.fillStyle = '#475569';
      ctx.fillText(String(idx + 1).padStart(2, '0'), 14, 78 + idx * 26);
      ctx.fillStyle = col;
      ctx.fillText(line, 50, 78 + idx * 26);
    });

    // Bottom Terminal
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 628, 512, 140);
    ctx.strokeStyle = '#1e293b';
    ctx.strokeRect(0, 628, 512, 140);
    ctx.fillStyle = '#22c55e';
    ctx.font = '14px monospace';
    ctx.fillText('$ python eval_icsmech.py --th 0.6', 16, 658);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('>> Fused CNN-LSTM F1 : 0.9533', 16, 686);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('>> Radar-Only F1     : 0.5041', 16, 712);
    ctx.fillText('>> MQTT Broker QoS 1 : CONNECTED', 16, 738);
  } else if (variant === 'oscilloscope') {
    ctx.fillStyle = '#04121b';
    ctx.fillRect(0, 0, 768, 512);
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.16)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= 768; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
    for (let y = 0; y <= 512; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(768, y);
      ctx.stroke();
    }
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let x = 0; x <= 768; x += 6) {
      const y = 210 + Math.sin(x * 0.032) * 95;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = 0; x <= 768; x += 6) {
      const y = 340 + (Math.sin(x * 0.025) > 0 ? -42 : 42);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else if (variant === 'poster') {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 768, 512);
    const hdr = ctx.createLinearGradient(0, 0, 768, 110);
    hdr.addColorStop(0, '#0f172a');
    hdr.addColorStop(1, '#1d4ed8');
    ctx.fillStyle = hdr;
    ctx.fillRect(0, 0, 768, 114);

    ctx.fillStyle = '#93c5fd';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('2ND INTERNATIONAL CONFERENCE ON SMART MECHATRONICS (ICSMech 2026) · BANDUNG', 28, 36);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('Enhancing Real-Time Object Detection via Early Fusion', 28, 70);
    ctx.fillText('of Radar and LiDAR Using CNN-LSTM Networks', 28, 100);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('Benchmark F1-Score Comparison (Threshold = 0.6)', 28, 162);

    const bars = [
      { label: 'Radar + LiDAR Fusion', val: 0.9533, col: '#2563eb', y: 192 },
      { label: 'Radar-Only Baseline', val: 0.5041, col: '#64748b', y: 268 },
      { label: 'LiDAR-Only Baseline', val: 0.3196, col: '#94a3b8', y: 344 },
    ];
    bars.forEach((b) => {
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(b.label, 28, b.y + 26);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(230, b.y, 420, 38);
      ctx.fillStyle = b.col;
      ctx.fillRect(230, b.y, 420 * b.val, 38);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(b.val.toFixed(4), 664, b.y + 26);
    });

    ctx.fillStyle = '#eff6ff';
    ctx.fillRect(28, 426, 712, 58);
    ctx.strokeStyle = '#bfdbfe';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 426, 712, 58);
    ctx.fillStyle = '#1e3a8a';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('Reifana Muhamad Al Kindi · Co-Author & Presenter · UPI × BRIN', 48, 462);
  } else {
    // Phone contact card
    const bg = ctx.createLinearGradient(0, 0, 256, 512);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 512);

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(128, 128, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('RK', 103, 140);

    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('Al Kindi', 88, 212);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px monospace';
    ctx.fillText('Mechatronics & AI', 56, 238);

    ['Email Me', 'WhatsApp', 'LinkedIn', 'Instagram'].forEach((btn, i) => {
      ctx.fillStyle = i === 0 ? '#ec4899' : 'rgba(255,255,255,0.12)';
      ctx.fillRect(28, 276 + i * 50, 200, 38);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(btn, 92, 300 + i * 50);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}


/**
 * Generates an editorial architectural certificate / award plaque texture
 * displayed inside the 3D museum glass frames when no scanned certificate file
 * has been placed yet (and cleanly upgraded whenever a real certificate/proof photo loads).
 */
export function createCertificatePlaqueTexture(opts: {
  award: string;
  event: string;
  organizer: string;
  project: string;
  year: string;
  accent?: string;
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 540;
  const ctx = canvas.getContext('2d')!;

  // Warm archival cotton paper background
  const bg = ctx.createLinearGradient(0, 0, 768, 540);
  bg.addColorStop(0, '#fcfaf5');
  bg.addColorStop(1, '#f3ede0');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 540);

  // Subtle paper grain
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(120,100,70,0.025)' : 'rgba(255,255,255,0.04)';
    ctx.fillRect(Math.random() * 768, Math.random() * 540, 2, 2);
  }

  const accent = opts.accent || '#b45309';

  // Double engraved brass border
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 720, 492);
  ctx.strokeStyle = 'rgba(180, 130, 60, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(36, 36, 696, 468);

  // Corner brass flourishes
  [
    [24, 24],
    [744, 24],
    [24, 516],
    [744, 516],
  ].forEach(([cx, cy]) => {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Top Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#78716c';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('CERTIFICATE OF ACHIEVEMENT · ' + opts.year, 384, 86);

  // Divider line
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(284, 104);
  ctx.lineTo(484, 104);
  ctx.stroke();

  // Award Title
  ctx.fillStyle = accent;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(opts.award, 384, 162);

  // Event & Organizer
  ctx.fillStyle = '#1c1917';
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText(opts.event, 384, 212);
  ctx.fillStyle = '#57534e';
  ctx.font = '16px sans-serif';
  ctx.fillText(opts.organizer, 384, 242);

  // Awarded to
  ctx.fillStyle = '#78716c';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('Presented to', 384, 290);

  ctx.fillStyle = '#0c0a09';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('Reifana Muhamad Al Kindi', 384, 330);

  // Project note
  ctx.fillStyle = '#44403c';
  ctx.font = '15px sans-serif';
  const shortProj = opts.project.length > 56 ? opts.project.slice(0, 56) + '…' : opts.project;
  ctx.fillText(shortProj, 384, 370);

  // Embossed Gold Seal (Bottom Right)
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(642, 434, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(642, 434, 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(opts.year, 642, 438);

  // Signature line (Bottom Left)
  ctx.strokeStyle = '#a8a29e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(92, 444);
  ctx.lineTo(270, 444);
  ctx.stroke();
  ctx.fillStyle = '#78716c';
  ctx.font = '12px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('VERIFIED PORTFOLIO RECORD', 92, 464);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}


/**
 * Natural architectural window view: warm sunlit morning sky + soft distant trees (day)
 * or serene deep twilight dusk sky + warm distant horizon (evening).
 */
export function createWindowViewTexture(isNight: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const sky = ctx.createLinearGradient(0, 0, 0, 512);
  if (isNight) {
    sky.addColorStop(0, '#0c162b');
    sky.addColorStop(0.55, '#1d2d4e');
    sky.addColorStop(0.85, '#3b3d5c');
    sky.addColorStop(1, '#4b3b47');
  } else {
    sky.addColorStop(0, '#8fb8de');
    sky.addColorStop(0.5, '#cde2f2');
    sky.addColorStop(0.85, '#f6ebd8');
    sky.addColorStop(1, '#e8dbc5');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 512);

  // Soft sun or twilight glow
  const glow = ctx.createRadialGradient(340, 175, 10, 340, 175, 190);
  if (isNight) {
    glow.addColorStop(0, 'rgba(255, 224, 178, 0.25)');
    glow.addColorStop(1, 'rgba(255, 224, 178, 0)');
  } else {
    glow.addColorStop(0, 'rgba(255, 250, 232, 0.92)');
    glow.addColorStop(1, 'rgba(255, 245, 215, 0)');
  }
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 512);

  // Distant soft hills / campus roofline silhouette
  ctx.fillStyle = isNight ? '#111a2c' : '#96a89b';
  ctx.beginPath();
  ctx.moveTo(0, 512);
  ctx.lineTo(0, 390);
  ctx.quadraticCurveTo(130, 340, 260, 375);
  ctx.quadraticCurveTo(400, 410, 512, 355);
  ctx.lineTo(512, 512);
  ctx.closePath();
  ctx.fill();

  // Soft foreground foliage silhouettes outside window
  ctx.fillStyle = isNight ? '#0a121f' : '#5f7a61';
  [
    [70, 440, 85],
    [165, 465, 72],
    [390, 455, 95],
    [470, 420, 75],
  ].forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createWoolFeltTexture() {
  const size = 256;
  const cCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  cCanvas.width = bCanvas.width = size;
  cCanvas.height = bCanvas.height = size;
  const cCtx = cCanvas.getContext('2d')!;
  const bCtx = bCanvas.getContext('2d')!;

  cCtx.fillStyle = '#2c2e33';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 2 + Math.random() * 5;
    const ang = Math.random() * Math.PI;
    cCtx.strokeStyle = i % 3 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.12)';
    cCtx.lineWidth = 1;
    cCtx.beginPath();
    cCtx.moveTo(x, y);
    cCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    cCtx.stroke();

    bCtx.fillStyle = i % 2 === 0 ? '#a8a8a8' : '#585858';
    bCtx.fillRect(x, y, 2, 2);
  }

  const map = configureRepeat(new THREE.CanvasTexture(cCanvas), 4, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = configureRepeat(new THREE.CanvasTexture(bCanvas), 4, 2);
  return { map, bumpMap };
}

/**
 * Crisp translucent holographic communication HUD texture projected above the Contact Emitter.
 */
export function createHologramCommsTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 320);

  // Subtle translucent holo backdrop
  const bg = ctx.createLinearGradient(0, 0, 512, 320);
  bg.addColorStop(0, 'rgba(6, 182, 212, 0.24)');
  bg.addColorStop(0.5, 'rgba(14, 165, 233, 0.14)');
  bg.addColorStop(1, 'rgba(37, 99, 235, 0.24)');
  ctx.fillStyle = bg;
  ctx.fillRect(10, 10, 492, 300);

  // Subtle horizontal hologram scanlines
  ctx.fillStyle = 'rgba(186, 230, 253, 0.08)';
  for (let y = 14; y < 306; y += 6) {
    ctx.fillRect(12, y, 488, 1.5);
  }

  // Crisp corner bracket frame
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.92)';
  ctx.lineWidth = 3;
  const corners = [
    [14, 42, 14, 14, 42, 14],
    [470, 14, 498, 14, 498, 42],
    [14, 278, 14, 306, 42, 306],
    [470, 306, 498, 306, 498, 278],
  ];
  corners.forEach(([x1, y1, x2, y2, x3, y3]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.stroke();
  });

  // Top Header + Live Signal Bars
  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('COMMS LINK // ONLINE', 34, 48);

  [12, 18, 24, 30].forEach((h, i) => {
    ctx.fillStyle = i < 3 ? '#38bdf8' : '#7dd3fc';
    ctx.fillRect(422 + i * 13, 52 - h, 8, h);
  });

  // Divider
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(34, 66);
  ctx.lineTo(478, 66);
  ctx.stroke();

  // Name & Channels
  ctx.fillStyle = '#f0f9ff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('REIFANA AL KINDI', 34, 110);

  ctx.fillStyle = '#bae6fd';
  ctx.font = '15px monospace';
  ctx.fillText('EMAIL   : mrkinnn7@gmail.com', 34, 156);
  ctx.fillText('WHATSAPP: +62 877-1930-3729', 34, 188);
  ctx.fillText('LINKEDIN: /in/raalkindi', 34, 220);
  ctx.fillText('IG      : @raalkindi', 34, 252);

  // Bottom status pulse bar
  ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.fillRect(34, 274, 444, 18);
  ctx.fillStyle = '#e0f2fe';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('CLICK HOLOGRAM TO INITIATE TRANSMISSION', 112, 287);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Draws a crisp, authentic preview of Kindi's Editorial Website Portfolio directly
 * onto the 3D ultrawide monitor screen (matches WebsitePortfolioView in Day & Night modes,
 * and embeds Kindi's real profile.png photo once loaded).
 */
export function createWebsiteMonitorTexture(
  isNight: boolean,
  profileImg?: HTMLImageElement | null
) {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  const bg = isNight ? '#0e0f12' : '#f8f7f4';
  const card = isNight ? '#18181b' : '#ffffff';
  const border = isNight ? '#27272a' : '#e7e5e4';
  const textMain = isNight ? '#f4f4f5' : '#1c1917';
  const textMuted = isNight ? '#a1a1aa' : '#57534e';
  const pillBg = isNight ? '#27272a' : '#f5f5f4';
  const ctaBg = isNight ? '#f4f4f5' : '#1c1917';
  const ctaText = isNight ? '#09090b' : '#ffffff';

  // Page Background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 640);

  // Sticky Top Browser / Navbar
  ctx.fillStyle = isNight ? '#141519' : '#ffffff';
  ctx.fillRect(0, 0, 1280, 58);
  ctx.fillStyle = border;
  ctx.fillRect(0, 57, 1280, 1.5);

  // Window dots
  ['#ef4444', '#f59e0b', '#22c55e'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(28 + i * 18, 29, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Brand in Navbar
  ctx.fillStyle = textMain;
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Reifana Muhamad Al Kindi', 96, 34);

  // Nav Links
  ctx.fillStyle = textMuted;
  ctx.font = '13px sans-serif';
  ['Projects', 'Awards', 'Research', 'Experience', 'Skills', 'Contact'].forEach((link, i) => {
    ctx.fillText(link, 535 + i * 84, 34);
  });

  // Right Pill Button
  ctx.fillStyle = ctaBg;
  ctx.beginPath();
  ctx.roundRect(1118, 15, 130, 28, 8);
  ctx.fill();
  ctx.fillStyle = ctaText;
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('Interactive CV', 1140, 33);

  // Left Hero Column
  // Status pill
  ctx.fillStyle = pillBg;
  ctx.beginPath();
  ctx.roundRect(72, 96, 360, 28, 14);
  ctx.fill();
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(90, 110, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = textMuted;
  ctx.font = 'bold 11px monospace';
  ctx.fillText('MECHATRONICS & AI · UPI · GPA 3.89 / 4.00', 104, 114);

  // Main Headline
  ctx.fillStyle = textMain;
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText('Reifana Muhamad Al Kindi', 72, 182);

  // Bio lines
  ctx.fillStyle = textMuted;
  ctx.font = '16px sans-serif';
  ctx.fillText(
    'Mechatronics & Artificial Intelligence undergraduate building TinyML wheelchairs,',
    72,
    220
  );
  ctx.fillText(
    'vision-triggered robots, multi-protocol IoT systems, and published Radar-LiDAR AI.',
    72,
    244
  );

  // Action Buttons
  ctx.fillStyle = ctaBg;
  ctx.beginPath();
  ctx.roundRect(72, 272, 178, 38, 10);
  ctx.fill();
  ctx.fillStyle = ctaText;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('Explore Projects (17)', 94, 296);

  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.fillStyle = card;
  ctx.beginPath();
  ctx.roundRect(264, 272, 188, 38, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = textMain;
  ctx.font = '13px sans-serif';
  ctx.fillText('mrkinnn7@gmail.com', 286, 296);

  // 4 Metric Boxes
  const stats = [
    { v: '3.89 / 4.00', l: 'GPA' },
    { v: '17+', l: 'Projects' },
    { v: '8 Honors', l: 'Awards' },
    { v: '0.9533', l: 'F1 Score' },
  ];
  stats.forEach((s, i) => {
    const sx = 72 + i * 182;
    ctx.fillStyle = card;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(sx, 336, 166, 70, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = textMain;
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(s.v, sx + 16, 368);
    ctx.fillStyle = textMuted;
    ctx.font = '12px monospace';
    ctx.fillText(s.l, sx + 16, 392);
  });

  // Bottom Featured Projects Preview Strip
  ctx.fillStyle = textMuted;
  ctx.font = 'bold 11px monospace';
  ctx.fillText('01 / SELECTED ENGINEERING PROJECTS — CLICK MONITOR TO READ & SCROLL', 72, 446);

  const previews = [
    {
      title: 'SukaJalan: Adaptive Smart Wheelchair (Edge AI TinyML)',
      badge: '98.04% F1 · <0.05 ms',
      sub: 'ESP32-S3 FreeRTOS · ToF + IMU · Multi-Protocol IoT',
    },
    {
      title: 'Autonomous Vision Fire-Fighting Line Follower Robot',
      badge: '200 Hz PID · <10 ms',
      sub: 'MobileNet v2 TensorFlow.js · Mosquitto MQTT · ESP32-S2',
    },
  ];
  previews.forEach((p, i) => {
    const px = 72 + i * 366;
    ctx.fillStyle = card;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(px, 464, 348, 140, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isNight ? 'rgba(245, 158, 11, 0.16)' : '#fef3c7';
    ctx.beginPath();
    ctx.roundRect(px + 16, 480, 148, 22, 6);
    ctx.fill();
    ctx.fillStyle = isNight ? '#fcd34d' : '#92400e';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(p.badge, px + 24, 495);

    ctx.fillStyle = textMain;
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(p.title.slice(0, 42), px + 16, 532);

    ctx.fillStyle = textMuted;
    ctx.font = '12px sans-serif';
    ctx.fillText(p.sub, px + 16, 560);
  });

  // Right Hero Portrait Card
  ctx.fillStyle = card;
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(856, 92, 352, 512, 22);
  ctx.fill();
  ctx.stroke();

  if (profileImg && profileImg.complete && profileImg.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(872, 108, 320, 412, 16);
    ctx.clip();
    // Cover-fit portrait image cleanly anchored near top
    const iw = profileImg.naturalWidth;
    const ih = profileImg.naturalHeight;
    const scale = Math.max(320 / iw, 412 / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = 872 + (320 - dw) / 2;
    const dy = 108 + Math.min(0, (412 - dh) * 0.18);
    ctx.drawImage(profileImg, dx, dy, dw, dh);
    ctx.restore();
  } else {
    ctx.fillStyle = pillBg;
    ctx.beginPath();
    ctx.roundRect(872, 108, 320, 412, 16);
    ctx.fill();
    ctx.fillStyle = textMuted;
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText('RK', 995, 325);
  }

  ctx.fillStyle = textMain;
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Kindi', 880, 556);
  ctx.fillStyle = textMuted;
  ctx.font = '13px sans-serif';
  ctx.fillText('IoT · TinyML · Robotics · UPI', 880, 580);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

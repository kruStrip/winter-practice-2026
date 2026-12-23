'use strict';

// Тесты чистой логики растра: запуск — `node --test tests/`
const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('../halftone.js');

const W = H.SOURCE_WIDTH;
const HGT = H.SOURCE_HEIGHT;

// Повторяет линейный градиент из app.js в виде массива RGBA.
function makeGradientPixels(width = W, height = HGT) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let x = 0; x < width; x++) {
    const t = (x + 0.5) / width;
    let gray = 255;
    for (let i = 1; i < H.GRADIENT_STOPS.length; i++) {
      const [p0, v0] = H.GRADIENT_STOPS[i - 1];
      const [p1, v1] = H.GRADIENT_STOPS[i];
      if (t <= p1) {
        gray = v0 + (v1 - v0) * (t - p0) / (p1 - p0);
        break;
      }
    }
    const v = Math.round(gray);
    for (let y = 0; y < height; y++) {
      const o = (y * width + x) * 4;
      data[o] = v;
      data[o + 1] = v;
      data[o + 2] = v;
      data[o + 3] = 255;
    }
  }
  return data;
}

function makeFlatPixels(width, height, r, g, b) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    data[i * 4] = r;
    data[i * 4 + 1] = g;
    data[i * 4 + 2] = b;
    data[i * 4 + 3] = 255;
  }
  return data;
}

test('luma: белый 255, чёрный 0, серый равен самому себе', () => {
  assert.equal(H.luma(255, 255, 255), 255);
  assert.equal(H.luma(0, 0, 0), 0);
  assert.ok(Math.abs(H.luma(130, 130, 130) - 130) < 1e-9);
});

test('pixelOffset умножает номер пикселя на 4 байта', () => {
  assert.equal(H.pixelOffset(0, 0, 640), 0);
  assert.equal(H.pixelOffset(1, 0, 640), 4);
  assert.equal(H.pixelOffset(40, 200, 640), 512160); // строка таблицы (40; 200)
  assert.equal(H.pixelOffset(472, 200, 640), 513888); // белая ячейка (472; 200)
  assert.equal(H.pixelOffset(40.9, 200.7, 640), 512160); // координаты центра округляются вниз
});

test('радиус: белая ячейка даёт 0, чёрная — половину шага', () => {
  assert.equal(H.radiusForCell(255, 16), 0);
  assert.equal(H.radiusForCell(0, 16), 8);
  assert.equal(H.radiusForCell(0, 24), 12);
  assert.ok(H.radiusForCell(36, 16) > H.radiusForCell(130, 16));
  assert.ok(H.radiusForCell(130, 16) > H.radiusForCell(240, 16));
  assert.ok(H.radiusForCell(240, 16) > 0);
  // площадь круга пропорциональна тёмности: r = (step / 2) * sqrt(darkness)
  const r = H.radiusForCell(130, 16);
  const darkness = 1 - 130 / 255;
  assert.ok(Math.abs((r * r) / 64 - darkness) < 1e-9);
});

test('gridLayout центрирует сетку и не обрезает круги', () => {
  assert.deepEqual(H.gridLayout(640, 400, 16), { cols: 40, rows: 25, offsetX: 8, offsetY: 8, step: 16 });
  assert.deepEqual(H.gridLayout(640, 400, 24), { cols: 26, rows: 16, offsetX: 20, offsetY: 20, step: 24 });
  assert.deepEqual(H.gridLayout(640, 400, 32), { cols: 20, rows: 12, offsetX: 16, offsetY: 24, step: 32 });

  for (const step of [8, 12, 16, 20, 24, 28, 32]) {
    const l = H.gridLayout(640, 400, step);
    const marginX = l.offsetX - step / 2;
    const marginY = l.offsetY - step / 2;
    assert.ok(marginX >= 0, 'левое поле при шаге ' + step);
    assert.ok(marginY >= 0, 'верхнее поле при шаге ' + step);
    assert.ok(l.offsetX + (l.cols - 1) * step <= 640 - marginX + 1e-9, 'правый край при шаге ' + step);
    assert.ok(l.offsetY + (l.rows - 1) * step <= 400 - marginY + 1e-9, 'нижний край при шаге ' + step);
  }
});

test('плоское белое поле не даёт ни одного круга', () => {
  const white = makeFlatPixels(64, 40, 255, 255, 255);
  const result = H.buildHalftone(white, 64, 40, 16);
  assert.equal(result.total, 8); // 4×2 ячейки
  assert.equal(result.circles.length, 0);
  assert.equal(result.skipped, 8);
});

test('плоское чёрное поле заполняет все ячейки кругами максимального радиуса', () => {
  const black = makeFlatPixels(64, 40, 0, 0, 0);
  const result = H.buildHalftone(black, 64, 40, 16);
  assert.equal(result.circles.length, 8);
  assert.equal(result.skipped, 0);
  for (const circle of result.circles) assert.equal(circle.radius, 8);
});

test('градиент: число кругов и пропусков для шагов 8, 16, 24, 32', () => {
  const pixels = makeGradientPixels();
  const expected = {
    8:  { cols: 80, rows: 50, total: 4000, drawn: 2850, skipped: 1150 },
    16: { cols: 40, rows: 25, total: 1000, drawn: 725,  skipped: 275 },
    24: { cols: 26, rows: 16, total: 416,  drawn: 304,  skipped: 112 },
    32: { cols: 20, rows: 12, total: 240,  drawn: 168,  skipped: 72 },
  };

  for (const [step, want] of Object.entries(expected)) {
    const r = H.buildHalftone(pixels, W, HGT, Number(step));
    assert.equal(r.layout.cols, want.cols, 'cols при шаге ' + step);
    assert.equal(r.layout.rows, want.rows, 'rows при шаге ' + step);
    assert.equal(r.total, want.total, 'total при шаге ' + step);
    assert.equal(r.circles.length, want.drawn, 'кругов при шаге ' + step);
    assert.equal(r.skipped, want.skipped, 'пропущено при шаге ' + step);
    assert.equal(r.circles.length + r.skipped, r.total);
  }
});

test('градиент: на тёмном краю круги крупнее, на белом они исчезают', () => {
  const pixels = makeGradientPixels();
  const r = H.buildHalftone(pixels, W, HGT, 16);
  const left = r.circles.find((c) => c.cx === 8);
  const middle = r.circles.find((c) => c.cx === 328);
  const rightmost = r.circles.reduce((a, b) => (a.cx > b.cx ? a : b));

  assert.ok(Math.abs(left.radius - 7.61) < 0.05);
  assert.ok(left.radius > middle.radius);
  assert.ok(rightmost.cx < 472);
  assert.ok(r.circles.every((c) => c.brightness < 255));
  assert.equal(r.circles.filter((c) => c.cx >= 472).length, 0);
  // белая полоса начинается примерно с x = 0.72 × 640 = 461
  assert.ok(r.circles.every((c) => c.cx < 461));
});

test('describeCell: (40; 200) — тёмная ячейка, (472; 200) — белая и не рисуется', () => {
  const pixels = makeGradientPixels();

  const dark = H.describeCell(pixels, W, 40, 200, 16);
  assert.equal(dark.offset, 512160);
  assert.equal(dark.a, 255);
  assert.equal(dark.r, dark.g);
  assert.equal(dark.g, dark.b);
  assert.ok(dark.brightness > 30 && dark.brightness < 45);
  assert.ok(dark.radius > 7 && dark.radius < 8);
  assert.equal(dark.drawn, true);

  const white = H.describeCell(pixels, W, 472, 200, 16);
  assert.equal(white.offset, 513888);
  assert.deepEqual([white.r, white.g, white.b, white.a], [255, 255, 255, 255]);
  assert.equal(white.brightness, 255);
  assert.equal(white.darkness, 0);
  assert.equal(white.radius, 0);
  assert.equal(white.drawn, false);
});

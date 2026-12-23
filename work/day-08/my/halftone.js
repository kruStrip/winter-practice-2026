/*
 * halftone.js — чистая логика полиграфического растра.
 * Не зависит от DOM: работает и в браузере (window.Halftone),
 * и в Node.js (require) — поэтому её легко проверить тестами.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api; // Node.js: тесты
  } else {
    root.Halftone = api; // Браузер: <script src="halftone.js">
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const SOURCE_WIDTH = 640;
  const SOURCE_HEIGHT = 400;
  const MIN_RADIUS = 0.5; // круги меньше половины пикселя не печатаем

  // Точки градиента: тёмный левый край -> серый -> белая полоса справа.
  // [позиция 0..1, серая яркость 0..255]
  const GRADIENT_STOPS = [
    [0.00, 20],  // #141414 — тёмный край
    [0.50, 154], // #9a9a9a — середина
    [0.72, 255], // #ffffff — начало белой полосы
    [1.00, 255], // #ffffff — здесь круги исчезают
  ];

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  // Яркость по формуле luma (Rec. 601): 0 — чёрный, 255 — белый.
  function luma(r, g, b) {
    return 0.299 * r + 0.587 * g + 0.114 * b;
  }

  // Смещение первого байта пикселя (x; y) в массиве RGBA.
  // В массиве 4 байта на пиксель: R, G, B, A.
  function pixelOffset(x, y, width) {
    return (Math.floor(y) * width + Math.floor(x)) * 4;
  }

  // Насколько ячейка тёмная: 0 — белая, 1 — чёрная.
  function darknessFromLuma(brightness) {
    return clamp(1 - brightness / 255, 0, 1);
  }

  // Радиус круга: площадь круга пропорциональна количеству «краски»,
  // поэтому из тёмности берём квадратный корень.
  function radiusForCell(brightness, step) {
    return (step / 2) * Math.sqrt(darknessFromLuma(brightness));
  }

  // Сетка центрируется в холсте: при шаге, не делящем ширину,
  // поля слева и справа одинаковые и круги не обрезаются.
  function gridLayout(width, height, step) {
    const cols = Math.floor(width / step);
    const rows = Math.floor(height / step);
    const offsetX = (width - cols * step) / 2 + step / 2;
    const offsetY = (height - rows * step) / 2 + step / 2;
    return { cols, rows, offsetX, offsetY, step };
  }

  /**
   * Превращает пиксели источника в список кругов.
   * imageData — массив [r,g,b,a, r,g,b,a, ...], width и height — размеры источника.
   * Возвращает { circles, total, skipped, layout }.
   */
  function buildHalftone(imageData, width, height, step) {
    const layout = gridLayout(width, height, step);
    const circles = [];
    let skipped = 0;

    for (let row = 0; row < layout.rows; row++) {
      for (let col = 0; col < layout.cols; col++) {
        const cx = layout.offsetX + col * step;
        const cy = layout.offsetY + row * step;
        const offset = pixelOffset(cx, cy, width);
        const r = imageData[offset];
        const g = imageData[offset + 1];
        const b = imageData[offset + 2];
        const brightness = luma(r, g, b);
        const radius = radiusForCell(brightness, step);

        if (radius < MIN_RADIUS) {
          skipped++; // белые и почти белые ячейки не печатаем
          continue;
        }

        circles.push({
          cx, cy, r, g, b,
          brightness,
          darkness: darknessFromLuma(brightness),
          radius,
          offset,
        });
      }
    }

    return { circles, total: layout.cols * layout.rows, skipped, layout };
  }

  // Описание одной ячейки для контрольной таблицы:
  // от смещения в RGBA до радиуса и признака «нарисован ли круг».
  function describeCell(imageData, width, cx, cy, step) {
    const offset = pixelOffset(cx, cy, width);
    const r = imageData[offset];
    const g = imageData[offset + 1];
    const b = imageData[offset + 2];
    const a = imageData[offset + 3];
    const brightness = luma(r, g, b);
    const darkness = darknessFromLuma(brightness);
    const radius = radiusForCell(brightness, step);
    return {
      cx, cy, offset, r, g, b, a, brightness, darkness, radius,
      drawn: radius >= MIN_RADIUS,
    };
  }

  return {
    SOURCE_WIDTH, SOURCE_HEIGHT, MIN_RADIUS, GRADIENT_STOPS,
    clamp, luma, pixelOffset, darknessFromLuma, radiusForCell,
    gridLayout, buildHalftone, describeCell,
  };
});

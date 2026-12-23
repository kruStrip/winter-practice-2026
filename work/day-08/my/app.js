/*
 * app.js (итоговая версия) — рисует градиент и растр.
 * Собственная доработка: ползунок «Шаг сетки» (8–32 px), который
 * перестраивает растр, обновляет счётчики и контрольную таблицу.
 */
(function () {
  'use strict';

  const H = window.Halftone;
  const W = H.SOURCE_WIDTH;
  const HEIGHT = H.SOURCE_HEIGHT;
  const STEP_MIN = 8;
  const STEP_MAX = 32;
  const STEP_DEFAULT = 16;
  const STEP_QUANTUM = 2;

  const INK = '#141414';
  const PAPER = '#fffdf8';

  const sourceCanvas = document.getElementById('source');
  const rasterCanvas = document.getElementById('raster');
  const sourceCtx = sourceCanvas.getContext('2d', { willReadFrequently: true });
  const rasterCtx = rasterCanvas.getContext('2d');
  const slider = document.getElementById('step');
  const stepValue = document.getElementById('stepValue');
  const stats = document.getElementById('stats');
  const tableBody = document.querySelector('#checkTable tbody');

  // 1. Источник: линейный серый градиент из массива остановок.
  function drawSource() {
    const gradient = sourceCtx.createLinearGradient(0, 0, W, 0);
    for (const [position, gray] of H.GRADIENT_STOPS) {
      gradient.addColorStop(position, `rgb(${gray}, ${gray}, ${gray})`);
    }
    sourceCtx.fillStyle = gradient;
    sourceCtx.fillRect(0, 0, W, HEIGHT);
  }

  // Шаг из ползунка; при первом запуске его можно задать в адресе: ?step=24
  function initialStep() {
    const requested = Number(new URLSearchParams(location.search).get('step'));
    if (!Number.isFinite(requested) || requested <= 0) return STEP_DEFAULT;
    const clamped = H.clamp(requested, STEP_MIN, STEP_MAX);
    return Math.round(clamped / STEP_QUANTUM) * STEP_QUANTUM;
  }

  function currentStep() {
    return Number(slider.value);
  }

  // 2. Растр: читаем пиксели источника и рисуем круги на втором холсте.
  function render() {
    const step = currentStep();
    stepValue.textContent = String(step);

    const imageData = sourceCtx.getImageData(0, 0, W, HEIGHT).data;
    const result = H.buildHalftone(imageData, W, HEIGHT, step);

    rasterCtx.fillStyle = PAPER;
    rasterCtx.fillRect(0, 0, W, HEIGHT);
    rasterCtx.fillStyle = INK;
    for (const circle of result.circles) {
      rasterCtx.beginPath();
      rasterCtx.arc(circle.cx, circle.cy, circle.radius, 0, Math.PI * 2);
      rasterCtx.fill();
    }

    stats.innerHTML =
      'Сетка <b>' + result.layout.cols + '×' + result.layout.rows +
      '</b> · ячеек <b>' + result.total + '</b> · кругов <b>' + result.circles.length +
      '</b> · белых пропущено <b>' + result.skipped + '</b>';

    renderCheck(imageData, result.layout);
    window.__halftone = { step, result };
  }

  // 3. Контрольная таблица: четыре ячейки среднего ряда.
  function renderCheck(imageData, layout) {
    const row = Math.floor(layout.rows / 2);
    const fractions = [0.05, 0.40, 0.68, 0.74];
    const columns = fractions.map((fraction) => {
      const col = Math.round((fraction * W - layout.offsetX) / layout.step);
      return H.clamp(col, 0, layout.cols - 1);
    });

    tableBody.innerHTML = '';
    for (const col of [...new Set(columns)]) {
      const cx = layout.offsetX + col * layout.step;
      const cy = layout.offsetY + row * layout.step;
      const cell = H.describeCell(imageData, W, cx, cy, layout.step);

      const tr = document.createElement('tr');
      tr.innerHTML =
        '<td>(' + Math.round(cell.cx) + '; ' + Math.round(cell.cy) + ')</td>' +
        '<td>' + cell.offset + '</td>' +
        '<td>' + cell.r + ', ' + cell.g + ', ' + cell.b + ', ' + cell.a + '</td>' +
        '<td>' + cell.brightness.toFixed(1) + '</td>' +
        '<td>' + cell.darkness.toFixed(3) + '</td>' +
        '<td>' + cell.radius.toFixed(2) + ' px</td>' +
        '<td class="' + (cell.drawn ? 'ok' : 'no') + '">' + (cell.drawn ? 'да' : 'нет — белая') + '</td>';
      tableBody.appendChild(tr);
    }
  }

  // 4. Доработка: ползунок перестраивает растр при каждом перемещении.
  slider.addEventListener('input', render);

  // 5. Запуск после загрузки страницы.
  slider.value = String(initialStep());
  drawSource();
  render();
})();

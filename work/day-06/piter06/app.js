const map = L.map('map', {
  preferCanvas: true, minZoom: 16, maxZoom: 19,
  maxBounds: [[59.9328, 30.322], [59.9442, 30.3446]]
}).setView([59.9376, 30.334], 16)
map.attributionControl.addAttribution(
  '<a href="https://osm.org/copyright">© OpenStreetMap</a> · OpenFreeMap / OpenMapTiles')
const colors = {
  landcover: '#b2d49b', water: '#75bff4',
  building: '#d8d1c0', transportation: '#ffffff'
}
for (const [name, color] of Object.entries(colors)) {
  L.geoJSON(city[name], {
    interactive: false,
    style: {color, weight: name === 'transportation' ? 4 : 0.6,
            fillOpacity: 1}
  }).addTo(map)
}

const museum = [59.9388, 30.3303]
const theatre = [59.9345, 30.3377]
const orange = '#e64017'
function dot(pos, color, size = 8) {
  return L.circleMarker(pos, {
    color: 'white', weight: 2, radius: size,
    fillColor: color, fillOpacity: 1
  })
}
function stopAt(pos, text) {
  dot(pos, orange).addTo(map).bindTooltip(text, {
    permanent: true, direction: 'top', className: 'label',
    offset: [0, -8]
  })
}
stopAt(museum, 'А  /  Русский музей')
stopAt(theatre, 'Б  /  Александринский театр')
function street(pos, name, angle) {
  const icon = L.divIcon({className: 'street', iconSize: [172, 16],
    html: '<div style="transform:rotate(' + angle + 'deg)">' + name + '</div>'})
  L.marker(pos, {icon, interactive: false}).addTo(map)
}
street([59.9359, 30.3328], 'НЕВСКИЙ ПРОСПЕКТ', 14)
street([59.9404, 30.3331], 'МИХАЙЛОВСКИЙ САД', 11)

const el = id => document.getElementById(id)
function panel(name, fields) {
  const box = document.createElement('section')
  box.innerHTML = '<h2>' + name + '</h2>' + fields
  el('tools').append(box)
}
panel('01 / Прогулка', `
  <select id="place" aria-label="Место">
    <option>Русский музей</option>
    <option>Александринский театр</option>
  </select><output id="walk">Выберите точку на карте</output>`)
const pin = dot(museum, '#2939b6')
function pick(pos) {
  pin.setLatLng(pos).addTo(map)
  const m = Math.round(pin.getLatLng().distanceTo(museum))
  el('walk').textContent = m + ' м от музея'
}
map.on('click', e => pick(e.latlng))
el('place').onchange = e => pick(
  e.target.selectedIndex ? theatre : museum)

function advice(m) {
  if (!Number.isFinite(m) || m < 0) return 'ошибка'
  const min = Math.ceil(m / 75)
  return min + ' мин · ' + (min <= 10 ? 'успеем' : 'опоздаем')
}
function showAdvice() {
  const m = Math.round(pin.getLatLng().distanceTo(museum))
  el('walk').textContent += ' · ' + advice(m)
}
map.on('click', showAdvice)
el('place').addEventListener('change', showAdvice)

const wiki = 'https://ru.wikipedia.org/w/api.php?action=query' +
  '&list=geosearch&gscoord=59.9345%7C30.3377&gsradius=700' +
  '&gslimit=15&format=json&origin=*'
const sights = L.layerGroup().addTo(map)
panel('У театра', '<button id="find">Википедия</button><output id="found"></output>')
el('find').onclick = async () => {
  if (sights.getLayers().length) {
    sights.clearLayers()
    el('found').textContent = ''
    return
  }
  el('find').disabled = true
  try {
    const data = await (await fetch(wiki)).json()
    if (data.error) throw Error(data.error.info)
    for (const item of data.query.geosearch) {
      const link = document.createElement('a')
      link.href = 'https://ru.wikipedia.org/?curid=' + item.pageid
      link.target = '_blank'
      link.textContent = item.title
      dot([item.lat, item.lon], '#087860', 6).bindPopup(link).addTo(sights)
    }
    el('found').textContent = 'Мест: ' + sights.getLayers().length
  } catch (e) { el('found').textContent = e.message }
  finally { el('find').disabled = false }
}

// Своя доработка: любая статья Википедии как цель прогулки.
panel('Цели прогулки', `
  <button id="goals">Найти цели</button>
  <output id="goalsNote">Википедия · 700 м от театра</output>
  <div id="goalsList"></div>`)
el('goals').onclick = async () => {
  el('goals').disabled = true
  el('goalsNote').textContent = 'Ищем…'
  try {
    const data = await (await fetch(wiki)).json()
    if (data.error) throw Error(data.error.info)
    const list = data.query.geosearch.map(item => {
      const meters = Math.round(
        L.latLng(item.lat, item.lon).distanceTo(museum))
      return {title: item.title, lat: item.lat, lon: item.lon,
              meters, minutes: Math.ceil(meters / 75)}
    }).sort((a, b) => a.minutes - b.minutes || a.meters - b.meters)
    el('goalsList').replaceChildren(...list.map(item => {
      const button = document.createElement('button')
      button.textContent = item.title + ' · ' + item.meters +
        ' м · ' + item.minutes + ' мин'
      button.onclick = () => {
        pick([item.lat, item.lon])
        showAdvice()
      }
      return button
    }))
    el('goalsNote').textContent =
      'Целей: ' + list.length + ' · отсортировано по времени'
  } catch (e) { el('goalsNote').textContent = 'Ошибка: ' + e.message }
  finally { el('goals').disabled = false }
}

async function getJSON(url) {
  const response = await fetch(url)
  if (!response.ok) throw Error('HTTP ' + response.status)
  return response.json()
}
const query = '[out:json];node[amenity=cafe][name](59.933,30.323,59.943,30.344);out body;'
const api = 'https://maps.mail.ru/osm/tools/overpass/api/interpreter?data='
const cafesURL = api + encodeURIComponent(query)
panel('02 / Кафе', `
  <button id="load">Найти кафе</button>
  <button id="heat">Плотность</button>
  <output id="count">Данные OpenStreetMap</output>`)
let cafes = []
el('load').onclick = async () => {
  el('load').disabled = true
  el('count').textContent = 'Ищем…'
  try {
    const data = await getJSON(cafesURL)
    cafes = data.elements
    el('count').textContent = 'Найдено: ' + cafes.length
    if (typeof drawCafes === 'function') drawCafes()
  } catch (e) {
    el('count').textContent = 'Ошибка: ' + e.message
  } finally { el('load').disabled = false }
}

const spots = L.layerGroup().addTo(map)
let heat
function drawCafes() {
  spots.clearLayers().addTo(map)
  if (heat) heat.remove()
  const points = []
  for (const cafe of cafes) {
    const pos = [cafe.lat, cafe.lon]
    const tag = document.createElement('b')
    tag.textContent = cafe.tags.name
    dot(pos, '#2939b6', 5).bindPopup(tag).addTo(spots)
    points.push(pos)
  }
  heat = L.heatLayer(points, {radius: 30, blur: 20, maxZoom: 16})
}
el('heat').onclick = () => {
  if (!heat) return
  if (map.hasLayer(spots)) {
    spots.remove()
    heat.addTo(map)
  } else {
    heat.remove()
    spots.addTo(map)
  }
}

function action(id, label, fn) {
  const btn = document.createElement('button')
  btn.textContent = label
  btn.onclick = fn
  el(id).before(btn)
  return btn
}
action('count', 'GeoJSON ↓', () => {
  if (!cafes.length) return
  const features = cafes.map(c => ({
    type: 'Feature', properties: {name: c.tags.name},
    geometry: {type: 'Point', coordinates: [c.lon, c.lat]}
  }))
  const data = {type: 'FeatureCollection', features}
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data)]))
  link.download = 'cafes.geojson'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
})

function nearby(list, center, radius) {
  return list.filter(c => Number.isFinite(c.lat) &&
    Number.isFinite(c.lon) &&
    L.latLng(c.lat, c.lon).distanceTo(center) <= radius).length
}
action('count', 'Сравнить', () => {
  if (!cafes.length) return
  const a = nearby(cafes, museum, 300)
  const b = nearby(cafes, theatre, 300)
  const best = a === b ? 'поровну' : a < b ? 'меньше у А' : 'меньше у Б'
  el('count').textContent = 'А: ' + a + ' · Б: ' + b + ' · ' + best
})

// Своя доработка: группировка кафе по сотам H3.
let dense
action('count', 'Соты', () => {
  if (!cafes.length) return
  const groups = new Map()
  for (const cafe of cafes) {
    if (!Number.isFinite(cafe.lat) || !Number.isFinite(cafe.lon)) continue
    const id = h3.latLngToCell(cafe.lat, cafe.lon, 10)
    groups.set(id, (groups.get(id) || 0) + 1)
  }
  let best = null, max = 0
  for (const [id, count] of groups) {
    if (count > max) { max = count; best = id }
  }
  const total = [...groups.values()].reduce((a, b) => a + b, 0)
  if (dense) dense.remove()
  if (best) {
    dense = L.polygon(h3.cellToBoundary(best), {
      color: '#e64017', weight: 2, fillColor: '#e64017',
      fillOpacity: 0.25, interactive: false
    }).addTo(map)
  }
  el('count').textContent = 'Сот: ' + groups.size +
    ' · плотнее всего: ' + max + ' · сумма ' + total +
    ' из ' + cafes.length
})

const routeBase = 'https://router.project-osrm.org/route/v1/driving/'
const coords = [museum, theatre].map(p =>
  [...p].reverse().join(',')).join(';')
const routeURL = routeBase + coords + '?overview=full&geometries=geojson'
panel('03 / Поездка', `
  <button id="drive">Маршрут А → Б</button>
  <output id="info">Автомобиль · OSRM</output>
  <output id="ride">Своя доработка: скорость по метрам</output>`)
let trip
el('drive').onclick = async () => {
  el('drive').disabled = true
  el('info').textContent = 'Строим…'
  try {
    const data = await getJSON(routeURL)
    if (!data.routes?.length) throw Error('Нет пути')
    trip = data.routes[0]
    el('info').textContent = Math.round(trip.distance) + ' м · ' +
      Math.ceil(trip.duration / 60) + ' мин'
    if (typeof paint === 'function') paint()
  } catch (e) { el('info').textContent = e.message }
  finally { el('drive').disabled = false }
}

let road, car, path, frame, routeMeters, spans
function paint() {
  cancelAnimationFrame(frame)
  if (road) road.remove()
  if (car) car.remove()
  road = L.geoJSON(trip.geometry, {
    color: orange, weight: 5
  }).addTo(map)
  path = trip.geometry.coordinates.map(([x, y]) => [y, x])
  spans = []
  routeMeters = 0
  for (let i = 1; i < path.length; i++) {
    routeMeters += L.latLng(path[i - 1]).distanceTo(path[i])
    spans.push(routeMeters)
  }
  car = dot(path[0], '#172529', 10).addTo(map)
  map.fitBounds(road.getBounds(), {padding: [42, 42], maxZoom: 17})
  el('ride').textContent = 'Маршрут: ' + Math.round(routeMeters) + ' м по дорогам'
}

function posAt(t, byMeters) {
  const clamped = Math.max(0, Math.min(1, t))
  if (!byMeters) {
    return path[Math.floor(clamped * (path.length - 1))]
  }
  const target = clamped * routeMeters
  let i = spans.findIndex(d => d >= target)
  if (i < 0) return path[path.length - 1]
  const before = i ? spans[i - 1] : 0
  const part = (target - before) / (spans[i] - before || 1)
  return L.latLng(
    path[i][0] + (path[i + 1][0] - path[i][0]) * part,
    path[i][1] + (path[i + 1][1] - path[i][1]) * part)
}

function drive(byMeters) {
  if (!car) return
  cancelAnimationFrame(frame)
  const start = performance.now()
  function move(now) {
    const t = Math.max(0, Math.min(1, (now - start) / 8000))
    car.setLatLng(t >= 1 ? path[path.length - 1] : posAt(t, byMeters))
    el('ride').textContent = (t * 8).toFixed(1) + ' с · ' +
      Math.round(t * 100) + '% пути' + (byMeters ? ' · по метрам' : '')
    if (t < 1) frame = requestAnimationFrame(move)
  }
  frame = requestAnimationFrame(move)
}

action('info', 'Пуск', () => drive(false))
action('info', 'Пуск · по метрам', () => drive(true))

function choice(seconds, wait, meters) {
  const ride = Math.ceil(seconds / 60 + wait)
  const walk = Math.ceil(meters / 75)
  return ride < walk ? 'машина' : 'пешком'
}
action('info', 'Сравнить', () => {
  if (!trip) return
  const direct = L.latLng(museum).distanceTo(theatre)
  el('info').textContent = 'Ожидание 3 мин · ' +
    choice(trip.duration, 3, direct)
})

const weatherURL = 'https://api.open-meteo.com/v1/forecast?' +
  'latitude=' + theatre[0] + '&longitude=' + theatre[1] +
  '&hourly=temperature_2m&timezone=Europe%2FMoscow&forecast_days=1'
panel('04 / Погода и сеть', `
  <button id="weather">Прогноз</button>
  <output id="temp">Open-Meteo · МСК</output>
  <div><canvas id="plot" hidden></canvas></div>`)
let hours
el('weather').onclick = async () => {
  el('weather').disabled = true
  try {
    hours = (await getJSON(weatherURL)).hourly
    el('temp').textContent = hours.time[0].slice(0, 10) +
      ' · 12:00 · ' + hours.temperature_2m[12] + ' °C · Open-Meteo'
    if (typeof graph === 'function') graph()
  } catch (e) { el('temp').textContent = e.message }
  finally { el('weather').disabled = false }
}

let chart
function graph() {
  if (chart) chart.destroy()
  el('plot').hidden = false
  chart = new Chart(el('plot'), {
    type: 'line',
    data: {
      labels: hours.time.map(s => s.slice(11, 16)),
      datasets: [{
        label: '°C', data: hours.temperature_2m,
        borderColor: orange, pointRadius: 2, borderWidth: 2
      }]
    },
    options: {
      plugins: {legend: {display: false}},
      scales: {x: {ticks: {maxTicksLimit: 5}}}
    }
  })
}

const center = h3.latLngToCell(...theatre, 10)
const cells = h3.gridDisk(center, 2)
const grid = L.layerGroup().addTo(map)
let off = new Set([center])
// Своя доработка: соту можно защитить от отключения кликом.
const protectedCells = new Set()
panel('Учебная авария', `<button id="reset">Сначала</button>
  <button id="next">+5 мин</button><output id="stat"></output>
  <output id="guard">Клик по соте — резервное питание</output>`)
function renderGrid() {
  grid.clearLayers()
  for (const id of cells) {
    const guard = protectedCells.has(id)
    L.polygon(h3.cellToBoundary(id), {
      color: '#172529', weight: 1, fillOpacity: 0.55,
      fillColor: guard ? '#2939b6' : off.has(id) ? orange : '#9ddca2'
    }).on('click', e => {
      L.DomEvent.stopPropagation(e)
      toggleProtect(id)
    }).addTo(grid)
  }
  el('stat').textContent = 'Без света: ' + off.size +
    ' из ' + cells.length
  if (protectedCells.size) el('stat').textContent +=
    ' · под защитой: ' + protectedCells.size
}
function showAffected() {
  el('stat').textContent += cafes.length ?
    ' · кафе: ' + cafes.filter(c =>
      off.has(h3.latLngToCell(c.lat, c.lon, 10))).length :
    ' · загрузите кафе'
}
function resetGrid() {
  off = new Set([center].filter(id => !protectedCells.has(id)))
  map.setView(theatre, 16)
  renderGrid()
  showAffected()
}
function step() {
  const next = new Set(off)
  for (const id of cells) {
    if (protectedCells.has(id)) continue
    if (h3.gridDisk(id, 1).some(n => off.has(n))) next.add(id)
  }
  for (const id of protectedCells) next.delete(id)
  off = next
  renderGrid()
  showAffected()
}
function toggleProtect(id) {
  if (protectedCells.has(id)) {
    protectedCells.delete(id)
    el('guard').textContent = 'Защита снята с соты · снова уязвима'
  } else {
    protectedCells.add(id)
    off.delete(id)
    el('guard').textContent = 'Сота под защитой · отключение пропущено'
  }
  renderGrid()
  showAffected()
}
el('reset').onclick = resetGrid
el('next').onclick = step

function drop(values) {
  let best = 0, index = -1
  for (let i = 1; i < values.length; i++) {
    const a = values[i - 1], b = values[i]
    if (Number.isFinite(a) && Number.isFinite(b) && a - b > best) {
      best = a - b
      index = i
    }
  }
  return index
}
action('temp', 'Спад', () => {
  if (!hours) return
  const i = drop(hours.temperature_2m)
  el('temp').textContent = i < 0 ? 'Снижения нет' :
    'Сильнее всего похолодало к ' + hours.time[i].slice(11)
})

# День 2 · Что фиксирует форма · Пара 1 · 4 курс РПО

## Что нужно было сделать

На второй день сайт первого дня продолжали превращать в размеченный лендинг. В первой паре нужно было проверить, что каждое действие посетителя оставляет понятный след: клик по внешней ссылке, скачивание файла, нажатие кнопки программы, неудачная отправка формы и успешная заявка. Для каждого действия — своё событие и свои параметры.

Отдельная задача — форма. Нужно было сохранить технические события `form_start` и `form_submit`, но добавить к ним бизнес-событие `generate_lead`, чтобы в отчётах было видно не просто «форму отправили», а «получили заявку». И проверить это на реальном опубликованном сайте.

По заданию требовалось:

1. Сверить поток `G-2KM4Y7J31R`, включённую улучшенную статистику и событие `scroll` в DebugView.
2. Добавить кнопку «Посмотреть программу» и событие `cta_click` с параметрами `button_name` и `page_section`, затем опубликовать изменение.
3. Заменить обработчик формы: сохранить `form_start` и `form_submit`, добавить `generate_lead` с `lead_source=contact_form`.
4. Проверить пять действий: внешнюю ссылку, скачивание PDF, кнопку, пустую и заполненную форму; для каждого записать ожидаемое и фактическое событие с параметрами.
5. Зарегистрировать специальные параметры `Button name` и `Page section`; в задании также предлагалось отметить `generate_lead` как ключевое событие.
6. Сдать журнал проверки и снимки параметров `cta_click` и `generate_lead`.

### Что означают термины

- **Событие** — запись о действии: `click`, `file_download`, `cta_click`, `form_start`, `form_submit`, `generate_lead`.
- **Параметр события** — уточнение к событию. Например, у `cta_click` есть `button_name=program` и `page_section=hero`: понятно, какая кнопка и в каком блоке.
- **Tag Assistant** — отладочный инструмент, который показывает события прямо на странице.
- **DebugView** — отладочная лента в GA4. В неё попадают только запросы с валидным параметром `_dbg`, поэтому часть событий приходится проверять через Network.

## Порядок выполнения

1. Проверил поток и улучшенную статистику, затем подключил сайт в Tag Assistant и нашёл `scroll` в DebugView.
2. Добавил кнопку «Посмотреть программу» и обработчик `cta_click`, закоммитил и дождался публикации.
3. Заменил форму и скрипт: `form_start` отправляется при первом вводе, `generate_lead` — после успешной записи, `form_submit` приходит следом.
4. Прогнал пять действий на опубликованном сайте и свёл результаты в таблицу раздела «Какие действия вы выполнили и на каких данных?».
5. Проверил события в Tag Assistant и DebugView, а `click` и `file_download` — сетевым захватом `g/collect`, поскольку DebugView их не показывал.
6. Зарегистрировал специальные параметры `button_name` и `page_section` и сохранил снимки параметров.

## Итог проверки

Проверка 15.12.2026, 11:00–12:16, на опубликованной версии сайта https://krustrip.github.io/ (GitHub Pages, коммит `09106ca`). Все пять действий дали ожидаемые события: внешняя ссылка и PDF — автоматические события Enhanced Measurement, кнопка — `cta_click`, пустая форма — только `form_start`, заполненная — `generate_lead` и `form_submit` с записью в реестре. Публикация не в Vercel: доступ к панели закрыт 2FA, поэтому шаги 2.3–2.5 проверял по коммиту и обновлению страницы.

## Пять действий: что должно произойти

Удобно держать перед глазами всю картину сразу. Пять действий — пять независимых проверок, и каждую можно воспроизвести отдельно.

![Схема пяти действий и их событий](screens/04-five-actions.png)

*Схема 1. Слева действие, справа ожидаемое событие и его параметры. Первые два события приходят автоматически из Enhanced Measurement, третье написано вручную, четвёртое и пятое показывает разницу между начатой и успешной отправкой. Схема построена по журналу проверки, это не снимок сервиса.*

| № | Действие | Ожидаемое событие | Фактическое событие | Параметры |
|---|---|---|---|---|
| 1 | Клик по внешней ссылке «Открыть GitHub» на Home | `click` с признаком внешнего перехода | `click` — 1 | `link_url=https://github.com/`, `link_domain=github.com`, `outbound=true`, `link_text=Открыть GitHub` |
| 2 | Клик по ссылке «Скачать материал» (`assets/analytics-guide.pdf`) | `file_download` | `file_download` — 1 | `file_name=/assets/analytics-guide.pdf`, `file_extension=pdf`, `link_url=https://krustrip.github.io/assets/analytics-guide.pdf`, `link_text=Скачать материал` |
| 3 | Клик по кнопке «Посмотреть программу» на Home | `cta_click` | `cta_click` — 1 | `button_name=program`, `page_section=hero` |
| 4 | «Отправить заявку» с пустым обязательным полем «Имя» на Contacts | `form_start`, без `form_submit` и `generate_lead` | `form_start` — 1; `form_submit` — 0, `generate_lead` — 0 | `form_id=lead-form`, `form_destination=…/exec`, `form_length=9`, `first_field_id=visitor-email`, `first_field_name=email`, `first_field_type=email`, `first_field_position=2` |
| 5 | «Отправить заявку» с заполненными «Тест» / `test@example.com` / Backend | `form_submit` + `generate_lead` | `generate_lead` — 1 сразу, `form_submit` — 1 с задержкой | `lead_source=contact_form`; `form_id=lead-form`, `form_destination=…/exec`; строка `REQ-5557C249-8975-42FE-94B2-BFFD6AF000CC` |

## Что показали пять проверок

### 1. Внешняя ссылка → `click`

Внешняя ссылка дала ровно одно событие `click`: `ep.link_url=https://github.com/`, `ep.link_domain=github.com`, `ep.outbound=true`, `ep.link_text=Открыть GitHub`. Переход открылся в новой вкладке, второго события не было.

Здесь ничего не настраивали вручную: Enhanced Measurement сам распознаёт переходы на другие домены. Проверка нужна была, чтобы убедиться, что автоматика включена и параметры заполняются.

### 2. Скачивание PDF → `file_download`

Скачивание PDF дало одно `file_download`: `ep.file_name=/assets/analytics-guide.pdf`, `ep.file_extension=pdf`, `ep.link_url=https://krustrip.github.io/assets/analytics-guide.pdf`, `ep.link_text=Скачать материал`. Файл действительно скачался.

### 3. Кнопка программы → `cta_click`

Кнопка программы дала одно `cta_click` с `button_name=program` и `page_section=hero`; блок `#program-preview` раскрылся. Это же событие видно в Tag Assistant.

![Tag Assistant: событие cta_click с параметрами button_name и page_section](screens/01-cta-click-params.png)

*Снимок 1. Tag Assistant, вкладка события: `cta_click` на Home — GA4 Lab. В блоке «Значения уровня данных» видно `eventModel`: `button_name: "program"`, `page_section: "hero"`, `send_to: "G-2KM4Y7J31R"`. Слева в ленте — точка `7 cta_click` и соседние шаги загрузки страницы. Это подтверждает оба специальных параметра.*

Зачем два параметра, а не один: имя кнопки отвечает на вопрос «что нажали», а секция — «где именно». Если на странице несколько одинаковых кнопок, без `page_section` их не различить.

### 4. Пустая форма → только `form_start`

Пустая форма дала только `form_start`: `form_id=lead-form`, `form_destination=…/exec`, `form_length=9`, первый заполненный элемент — email (`first_field_id=visitor-email`, `first_field_name=email`, `first_field_type=email`, `first_field_position=2`). Браузер остановил отправку сообщением «Please fill out this field» у поля `name`. Ни `form_submit`, ни `generate_lead` не отправились, новая строка в `leads` не появилась — до и после попытки в таблице было пять записей.

Это важный отрицательный результат. Событие «начал заполнять» есть, а события «заявка создана» нет — именно так и должно быть, когда форма не прошла проверку.

### 5. Заполненная форма → `generate_lead` и `form_submit`

Заполненная форма сразу отправила `generate_lead` с `ep.lead_source=contact_form`, а через несколько секунд — `form_submit` с `form_id=lead-form` и `form_destination=…/exec`. В таблице появилась строка 7: `REQ-5557C249-8975-42FE-94B2-BFFD6AF000CC`, 15.12.2026 12:16:02, Тест, `test@example.com`, backend, direct / none / not_set. В отличие от версии `42d3255`, текущий обработчик не вызывает `preventDefault()` на штатном пути, поэтому `form_submit` теперь приходит.

![Tag Assistant: событие generate_lead с lead_source contact_form](screens/02-generate-lead-params.png)

*Снимок 2. Tag Assistant на Contacts — GA4 Lab: событие `generate_lead`. В `eventModel` видно `lead_source: "contact_form"` и `send_to: "G-2KM4Y7J31R"`; в `element` перечислены поля формы `#lead-form`. В ленте слева этому событию предшествуют `form_start` и взаимодействия с формой. Снимок подтверждает источник заявки.*

Параметр `lead_source=contact_form` отделяет заявки из формы от других возможных источников. Без него событие `generate_lead` было бы обезличено: непонятно, откуда пришла заявка.

## Почему события формы приходят не сразу

`form_start` отправляется при первом вводе, `generate_lead` — после успешной записи, а `form_submit` может задержаться на несколько секунд. Поэтому после нажатия кнопки нельзя сразу делать вывод «события нет»: нужно подождать до 8 секунд.

![Схема порядка событий формы](screens/05-event-order.png)

*Схема 2. Слева направо: первый ввод → `form_start`, успешная запись → `generate_lead`, через 1–8 секунд → `form_submit`, затем строка в таблице. Внизу показан отрицательный случай: пустая форма останавливается браузером и даёт только `form_start`.*

## Как проверял события

События проверял в Tag Assistant и DebugView (`cta_click`, `generate_lead`), а также сетевым захватом `fetch`/`sendBeacon` в main world. DebugView принимает только запросы с валидным `_dbg`, а `gtm_debug=day02` его не добавляет, поэтому клик и скачивание, которых в DebugView не оказалось, подтверждены сетевым захватом. Захват сохранял тело запроса `g/collect` и разбирал его как `URLSearchParams`; задержка отправки `form_submit` достигала нескольких секунд, поэтому после действия ждал до 8 с.

![GA4 DebugView: лента событий page_view, cta_click, form_start и generate_lead](screens/03-debugview.png)

*Снимок 3. GA4, отладочная лента за последние 30 минут: `page_view` 2, `cta_click` 1, `form_start` 1, `generate_lead` 1, `scroll` 1, `user_engagement` 1 — всего 7 событий. В этой ленте нет `click` и `file_download`: их пришлось проверять сетевым захватом, потому что DebugView показывает только запросы с валидным `_dbg`.*

### Специальные параметры

Дополнительно зарегистрировал специальные параметры `Button name` (`button_name`) и `Page section` (`page_section`) с областью действия «Событие»; в отчётах они появятся после обработки новых данных. Отметку `generate_lead` как ключевого события в этом отчёте не подтверждаю: проверены только сами события и их параметры.

## Что подтверждают файлы и что осталось проверить?

Файлы подтверждают: внешняя ссылка и PDF дают автоматические события Enhanced Measurement с ожидаемыми параметрами, кнопка отправляет ровно один `cta_click`, пустая форма не создаёт заявку, а заполненная даёт `generate_lead` и `form_submit` и строку с тем же `request_id`, который показан под формой. Снимок `generate_lead` подтверждает параметр `lead_source=contact_form`; сетевое подтверждение текущей отправки — запись в `leads` и захват `g/collect`.

Приложения: `screens/01-cta-click-params.png` — параметры `cta_click` (`button_name=program`, `page_section=hero`); `screens/02-generate-lead-params.png` — параметр `generate_lead` (`lead_source=contact_form`); `screens/03-debugview.png` — лента DebugView с `page_view`, `scroll`, `cta_click`, `form_start`, `generate_lead`. На снимках нет личных данных: в форме только учебный псевдоним «Тест» и адрес `test@example.com`, верх окна с профилем обрезан.

Осталось проверить: (1) появятся ли `Button name` и `Page section` в отчётах после обработки и не нужно ли ждать до 24 часов; (2) совпадёт ли число `generate_lead` с числом строк `leads` за период; (3) как отличить повторную отправку от новой — `request_id` сохраняется до сброса формы, поэтому дубль возможен; (4) нужен ли столбец `utm_content` для различия материалов.

## Как повторить

1. Открыть https://krustrip.github.io/ в окне с Tag Assistant или с включённым DebugView.
2. Нажать «Открыть GitHub», «Скачать материал» и «Посмотреть программу» — проверить `click`, `file_download`, `cta_click` и их параметры.
3. На Contacts нажать «Отправить заявку» с пустым именем — убедиться, что есть только `form_start` и нет новой строки в `leads`.
4. Заполнить «Тест» / `test@example.com` / Backend и отправить — дождаться `generate_lead`, затем `form_submit` (до 8 с) и появления строки в `leads`.
5. В DevTools → Network найти `g/collect` и сверить `en`, `tid`, `ep.*` с ожидаемыми значениями.

## Ограничения

Публикация на GitHub Pages вместо Vercel (2FA) и проверка `click`/`file_download` сетевым захватом вместо DebugView (нет валидного `_dbg`). `form_submit` приходит с задержкой, поэтому вывод о событии делается после ожидания, а не сразу.

# Зимняя академия · 4 курс · День 02 · Пара 03

**Пост, автоматизация и проверка четырёх меток**

**Что сделано и на каких данных**  
Instagram и ManyChat мне недоступны: нет учебного профиля и второго аккаунта для комментария, поэтому пара выполнена по ветке «Если нет доступа к Instagram или ManyChat» — приложены макет поста и схема ожидаемых ответов, а проверка меток сделана на опубликованном сайте. Материал — страница `guide.html` из репозитория `kruStrip/kruStrip.github.io` (чек-лист «Как начать изучать backend», обложка `backend-guide.png` из `day-02-kit/pair-03`). Ссылка в материале: `https://krustrip.github.io/guide.html?utm_source=instagram&utm_medium=social&utm_campaign=backend_guide&utm_content=reel01`.

**Какой пост подготовлен, что запускает правило и какие ответы ожидаются**  
Макет (`screens/01-post-mock.png`): профиль `backend_study_lab`, обложка с надписью «ГАЙД», подпись «Хотите чек-лист «Как начать изучать backend»? Напишите ГАЙД в комментариях — получите ссылку в Direct». Схема (`screens/02-flow-mock.png`, текстом — `messages.md`): правило «IG · Backend Guide · Reel 01», Trigger *User comments on your Post or Reel* → *Specific Post or Reel* (Reel 01), ключевое слово `ГАЙД`. Public Reply: «Проверьте Direct — там будет ссылка на материал.» Private Reply: «Привет! Вот чек-лист «Как начать изучать backend». Нажмите «Получить материал», чтобы открыть его на сайте.» с кнопкой «Получить материал» → *Open Website* на ссылку выше. Ожидаемые ответы: комментарий `ГАЙД` под Reel 01 запускает оба ответа; «Спасибо» не запускает (нет ключевого слова); `ГАЙД` под другой публикацией не запускает (не совпал источник); сценарий в статусе Draft не отвечает. Реальных ответов в Direct я не получил — правило не создавалось, потому что подключать нечего.

**Что показали метки на сайте**  
Ссылку открывал в Chrome. На `guide.html` в адресной строке видны все четыре метки (`screens/03-guide-url.png`). Скрипт `guide.js` переносит `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` в ссылку «Перейти к заявке →» на `contacts.html` — после клика адрес формы сохраняет все четыре метки (`screens/04-contacts-form-url.png`), форма заполнена тестовыми значениями (`Тест`, `student@example.com`, Backend). На клик по ссылке уходит событие `cta_click`: сетевой захват запроса `google-analytics.com/g/collect` дал `en=cta_click`, `ep.button_name=guide_to_form`, `ep.page_section=backend_guide`, `ep.transport_type=beacon`, `dl=https://krustrip.github.io/guide.html?utm_source=instagram&utm_medium=social&utm_campaign=backend_guide&utm_content=reel01`. В DebugView это событие не появляется — в запросе нет параметра `_dbg`, поэтому доказательством служит захват сети, а не снимок отладчика.

После отправки формы заявка записалась в `leads` строкой 4: `request_id REQ-F7E8E599-C37F-4A2E-A884-23D93E6793DB`, `created_at 15.12.2026 11:44:38`, `name Тест`, `email student@example.com`, `direction backend`, `utm_source instagram`, `utm_medium social`, `utm_campaign backend_guide`, `status new` (`screens/05-leads-row.png`). Одновременно ушло событие `generate_lead` с `lead_source=contact_form`.

**Таблица четырёх меток: материал → форма → реестр**

| Метка | Страница материала (`guide.html`) | Форма (`contacts.html`) | Реестр `leads` |
|---|---|---|---|
| `utm_source` | `instagram` | `instagram` — видна в адресной строке | `instagram` (столбец F) |
| `utm_medium` | `social` | `social` | `social` (столбец G) |
| `utm_campaign` | `backend_guide` | `backend_guide` | `backend_guide` (столбец H) |
| `utm_content` | `reel01` | `reel01` | поля нет — в таблице нет столбца `utm_content`, значение видно только в адресе |

**Что подтверждают файлы и что осталось проверить**  
Подтверждено: четыре метки доходят от материала до формы, три из них сохраняются в реестре, `cta_click` уходит с ожидаемыми параметрами, заявка с метками Instagram создаётся и попадает в `leads` строкой 4. Не подтверждено: доставка ссылки в Direct, срабатывание правила ManyChat и публичный ответ — публикации и сценария не было; макет и схема показывают, что и как должно произойти. Осталось проверить при появлении учебного Instagram: создать Reel 01 и правило, отправить `ГАЙД` со второго аккаунта, убедиться в двух ответах и в переходе по кнопке, затем отключить учебное правило. Отдельно стоит решить, нужен ли столбец `utm_content` в `leads`: сейчас различие между Reels одного сценария в реестре не видно.

**Приложения**
- `screens/01-post-mock.png` — макет поста: обложка, подпись, ключевое слово, ожидаемые ответы.
- `screens/02-flow-mock.png` — схема «комментарий → Direct → сайт» с отрицательными примерами.
- `screens/03-guide-url.png` — `guide.html` с четырьмя метками в адресной строке.
- `screens/04-contacts-form-url.png` — форма с сохранёнными метками и заполненными полями.
- `screens/05-leads-row.png` — строка 4 в `leads` с метками Instagram и `request_id`.
- `messages.md` — тексты ответов и параметры правила.

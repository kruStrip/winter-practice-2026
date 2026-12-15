# День 2 · Что фиксирует форма · Пара 1 · 4 курс РПО

## Какие действия вы выполнили и на каких данных?

Проверка 15.12.2026, 11:00–12:16, на опубликованной версии сайта https://krustrip.github.io/ (GitHub Pages, коммит 09106ca). Публикация не в Vercel: доступ к панели Vercel закрыт 2FA, поэтому шаги 2.3–2.5 проверял по коммиту и обновлению страницы.

Пять действий и журнал:

| № | Действие | Ожидаемое событие | Фактическое событие | Параметры |
|---|---|---|---|---|
| 1 | Клик по внешней ссылке «Открыть GitHub» на Home | click с признаком внешнего перехода | click — 1 | link_url=https://github.com/, link_domain=github.com, outbound=true, link_text=Открыть GitHub |
| 2 | Клик по ссылке «Скачать материал» (assets/analytics-guide.pdf) | file_download | file_download — 1 | file_name=/assets/analytics-guide.pdf, file_extension=pdf, link_url=https://krustrip.github.io/assets/analytics-guide.pdf, link_text=Скачать материал |
| 3 | Клик по кнопке «Посмотреть программу» на Home | cta_click | cta_click — 1 | button_name=program, page_section=hero |
| 4 | «Отправить заявку» с пустым обязательным полем «Имя» на Contacts | form_start, без form_submit и generate_lead | form_start — 1; form_submit — 0, generate_lead — 0 | form_id=lead-form, form_destination=…/exec, form_length=9, first_field_id=visitor-email, first_field_name=email, first_field_type=email, first_field_position=2 |
| 5 | «Отправить заявку» с заполненными «Тест» / test@example.com / Backend | form_submit + generate_lead | generate_lead — 1 сразу, form_submit — 1 с задержкой | lead_source=contact_form; form_id=lead-form, form_destination=…/exec; строка REQ-5557C249-8975-42FE-94B2-BFFD6AF000CC |

События проверял двумя способами: в Tag Assistant и DebugView (cta_click, generate_lead) и сетевым захватом fetch/sendBeacon в main world, потому что DebugView принимает только запросы с валидным _dbg, а gtm_debug=day02 его не добавляет. Захват сохранял тело запроса g/collect и разбирал его как URLSearchParams; задержка отправки form_submit достигала нескольких секунд, поэтому после действия ждал до 8 с.

## Что показали пять проверок и какие параметры пришли?

1. Внешняя ссылка дала ровно одно событие click: ep.link_url=https://github.com/, ep.link_domain=github.com, ep.outbound=true, ep.link_text=Открыть GitHub; переход открылся в новой вкладке, второго события не было.
2. Скачивание PDF дало одно file_download: ep.file_name=/assets/analytics-guide.pdf, ep.file_extension=pdf, ep.link_url=https://krustrip.github.io/assets/analytics-guide.pdf, ep.link_text=Скачать материал; файл действительно скачался.
3. Кнопка программы дала одно cta_click с button_name=program и page_section=hero; блок #program-preview раскрылся. Это же событие видно в Tag Assistant (screens/01-cta-click-params.png).
4. Пустая форма дала только form_start (form_id=lead-form, form_destination=…/exec, form_length=9, первый заполненный элемент — email): браузер остановил отправку сообщением «Please fill out this field» у поля name. Ни form_submit, ни generate_lead не отправились, новая строка в leads не появилась — до и после попытки в таблице было пять записей.
5. Заполненная форма сразу отправила generate_lead с ep.lead_source=contact_form, а через несколько секунд — form_submit с form_id=lead-form и form_destination=…/exec. В таблице появилась строка 7: REQ-5557C249-8975-42FE-94B2-BFFD6AF000CC, 15.12.2026 12:16:02, Тест, test@example.com, backend, direct / none / not_set. В отличие от версии 42d3255, текущий обработчик не вызывает preventDefault() на штатном пути, поэтому form_submit теперь приходит.
Дополнительно зарегистрировал специальные параметры Button name (button_name) и Page section (page_section) с областью действия «Событие»; в отчётах они появятся после обработки новых данных.

## Что подтверждают ваши файлы и что осталось проверить?

Файлы подтверждают: внешняя ссылка и PDF дают автоматические события Enhanced Measurement с ожидаемыми параметрами, кнопка отправляет ровно один cta_click, пустая форма не создаёт заявку, а заполненная даёт generate_lead и form_submit и строку с тем же request_id, который показан под формой. Снимок generate_lead подтверждает параметр lead_source=contact_form; сетевое подтверждение текущей отправки — запись в leads и захват g/collect.
Приложения: screens/01-cta-click-params.png — параметры cta_click (button_name=program, page_section=hero); screens/02-generate-lead-params.png — параметр generate_lead (lead_source=contact_form); screens/03-debugview.png — лента DebugView с page_view, scroll, cta_click, form_start, generate_lead. На снимках нет личных данных: в форме только учебный псевдоним «Тест» и адрес test@example.com, верх окна с профилем обрезан.
Осталось проверить: (1) появятся ли Button name и Page section в отчётах после обработки и не нужно ли ждать до 24 часов; (2) совпадёт ли число generate_lead с числом строк leads за период; (3) как отличить повторную отправку от новой — request_id сохраняется до сброса формы, поэтому дубль возможен; (4) нужен ли столбец utm_content для различия материалов.
Отклонения: публикация на GitHub Pages вместо Vercel (2FA) и проверка click/file_download сетевым захватом вместо DebugView (нет валидного _dbg).

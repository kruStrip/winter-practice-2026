# Зимняя академия · 4 курс · День 01 · Пара 02

**Ссылка Telegram**  
https://example.com/?utm_source=telegram&utm_medium=social&utm_campaign=winter_post

**Ссылка VK**  
https://example.com/?utm_source=vk&utm_medium=social&utm_campaign=winter_post

**Что сохранилось при переходе и как вы устранили потерю источника?**  
В реестре links.csv нашлись шесть ошибок. A: utm_source=Telegram → telegram (регистр). B: utm_sorce → utm_source (пропущена u). C: метки стояли после #, перенёс их в строку запроса перед #. D: между utm_source=vk и utm_medium не было &, добавил разделитель. E: winter__post → winter_post (лишний разделитель). F: два utm_source подряд, оставил один vk по столбцу source. Все шесть строк проверены формой: «Все шесть строк верны».

Потерю источника проверил на стенде 02-utm. Взял ссылку VK и убрал u в utm_sorce: страница открылась, но скрытое поле input[name="utm_source"] получило (not set), а utm_medium=social и utm_campaign=winter_post сохранились; строка заявки после test-01 — test-01 / (not set) / social / winter_post (missing.png). После возврата буквы те же шаги «Открыть ссылку» → «Перейти к программе» → test-01 → «Сохранить заявку» дали vk / social / winter_post в скрытых полях и в строке заявки (source.png). Для Telegram A аналогично получились telegram / social / winter_post.

Адрес /programma.html без меток сам по себе ошибку не доказывает: стенд намеренно убирает query при внутреннем переходе и берёт значения из sessionStorage. Поэтому проверять нужно скрытые поля и сохранённую строку, а не только адресную строку. В Network входной документ открывался с параметрами и кодом 200 даже при опечатке — маршрут страницы не зависит от имени параметра. Повторить: открыть 02-utm/index.html, вставить ссылку, нажать «Открыть ссылку», затем «Перейти к программе», ввести test-01 и сохранить заявку.

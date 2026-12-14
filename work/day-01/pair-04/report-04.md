# Зимняя академия · День 01 · Пара 04

**Результат проверки**  
Подтверждено в Realtime

**Репозиторий сайта на GitHub**  
https://github.com/kruStrip/ga4-analytics-lab-rpo17

**Production URL**  
https://krustrip.github.io/ga4-analytics-lab-rpo17/

**Ссылка Telegram с метками**  
https://krustrip.github.io/ga4-analytics-lab-rpo17/?utm_source=telegram&utm_medium=social&utm_campaign=winter_post

**Ссылка VK с метками**  
https://krustrip.github.io/ga4-analytics-lab-rpo17/?utm_source=vk&utm_medium=social&utm_campaign=winter_post

**Проверка трёх файлов и ID**  
Тег Google (gtag.js) вставлен сразу после `<head>` в `index.html`, `about.html` и `contacts.html` — по одному блоку в каждом файле. В загрузчике `googletagmanager.com/gtag/js?id=…` и в `gtag('config', …)` стоит один и тот же идентификатор `G-2KM4Y7J31R`; цифровой номер потока `16548191754` в теге не используется. Изменения зафиксированы коммитом `263e8e9` «Add GA4 Google tag» в ветке `main`. На опубликованных страницах тег присутствует: проверено поиском `G-2KM4Y7J31R` в исходном коде Home, About и Contacts по постоянному адресу.

**Что увидели в Realtime? Какие подтверждения отсутствуют?**  
Проверка 14.12.2026, около 19:20–19:35. В обзоре Realtime — 3 активных пользователя за последние 30 минут (2 за 5 минут в момент снимка 05). Карточка «Просмотры / Заголовок страницы»: Home — GA4 Lab — 5, About — GA4 Lab — 1, Contacts — GA4 Lab — 1, всего 7. Карточка «Количество событий / Название события»: `page_view` — 7, то есть сумма просмотров совпала с числом событий. Не подтверждено в Realtime: источник сеанса — в карточке «Атрибуция в реальном времени» стоит «Нет данных», поэтому привязку визита к `utm_source=telegram` по этому отчёту показать нельзя; метки видны только в параметре `dl` запроса `g/collect`. Публикация выполнена не в Vercel (см. ниже), поэтому снимок 01 показывает статус GitHub Pages, а не панель Vercel.

**Что показала проверка? Если нашли ошибку, как изменился результат после исправления?**  
В Network при открытии ссылки `https://krustrip.github.io/ga4-analytics-lab-rpo17/?utm_source=telegram&utm_medium=social&utm_campaign=winter_post` браузер запросил документ с тремя метками, загрузил `gtag/js` и отправил POST на `https://www.google-analytics.com/g/collect` с `tid=G-2KM4Y7J31R` и `en=page_view`; в `dl` был адрес Home с UTM-параметрами. Переходы по меню дали отдельные просмотры: `dl=/about.html` и `dl=/contacts.html`, заголовки About — GA4 Lab и Contacts — GA4 Lab; это совпало с числами в Realtime (5 + 1 + 1 = 7). Ошибок в разметке не нашли, исправления не потребовались. Отклонение от инструкции: вход в Vercel упирается в двухфакторную проверку и отсутствие GitHub-сессии в браузере, поэтому сайт опубликован из того же репозитория через GitHub Pages — статическая выдача из корня (`/`), без команды сборки: статус сборки `built`, ветка `main`, коммит `263e8e9`, адрес отвечает HTTP 200. Повторить проверку можно так: открыть ссылку с метками в приватном окне, в DevTools → Network найти `g/collect`, сверить `tid`, `en` и `dl`, затем в GA4 открыть «Обзор в режиме реального времени» и сравнить `page_view` с суммой просмотров по заголовкам.

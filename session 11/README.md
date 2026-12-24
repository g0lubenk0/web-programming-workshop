# Домашка 11 — сборка, публикация и подготовка проекта

Одиннадцатое занятие: Student Management System готовится к защите.
Адрес API вынесен в переменные окружения, SPA собирается в `dist/spa`,
использует hash-историю и публикуется на GitHub Pages. Здесь же лежат
материалы для защиты: архитектура на пяти слайдах и три вопроса с ответами.

## Как запустить

Нужны два терминала.

```bash
# терминал 1
npm install
npm run api
```

```bash
# терминал 2
npm run dev
```

`npm run api` поднимает JSON Server на http://localhost:3000, `npm run dev` —
Quasar на http://localhost:9000. Вход учебный: `teacher` / `12345`.
Сам JSON Server остаётся локальным: это ограничение учебного backend,
а не ошибка сборки (подробнее ниже).

## Production-сборка

```bash
npm run build
```

Команда запускает `quasar build` и создаёт `dist/spa/`:

```text
dist/spa/
  index.html                 — единственная HTML-точка входа
  assets/*-[hash].js|css     — минифицированный JS/CSS с хешем содержимого
  icons/                     — иконки приложения
  favicon.ico
  .nojekyll                  — чтобы GitHub Pages не обрабатывал сайт Jekyll
```

Хеш в именах ассетов даёт cache busting: после новой сборки браузер запросит
новый JS/CSS, а не возьмёт старый из кеша. Папка `dist/` есть в `.gitignore`:
артефакт собирается заново при публикации (в GitHub Actions) или локально
и не коммитится в основную ветку. Для проверки вручную папку `dist/spa`
можно отдать любым статическим сервером; `file://` не подойдёт из-за ES-модулей.

## Адрес API и базовый путь

`quasar.config.js` читает две переменные окружения на этапе сборки:

| Переменная | Что задаёт | По умолчанию |
| --- | --- | --- |
| `API_URL` | `baseURL` общего Axios-клиента | `http://localhost:3000` |
| `PUBLIC_PATH` | `build.publicPath`, префикс для JS/CSS/иконок | `/` в dev, `/web-programming-workshop/` в production |

В установленном `@quasar/app-vite` 3 современный аналог `build.env` из
методички называется `build.defineEnv`: он превращает
`import.meta.env.API_URL` в строку на этапе сборки. Компоненты и store
не содержат адреса API: его хранит только `src/api/index.js`. Поэтому сборка
под другой backend не требует правок кода.

PowerShell:

```powershell
$env:API_URL = 'https://api.example.com'
$env:PUBLIC_PATH = '/web-programming-workshop/'
npm run build
```

bash:

```bash
API_URL=https://api.example.com \
PUBLIC_PATH=/web-programming-workshop/ \
npm run build
```

Чтобы собрать вариант для локального корня, временно задайте
`PUBLIC_PATH=/`. Для обычной сборки в git-репозиторий пример значений лежит
в [`.env.example`](.env.example); он необязателен и не содержит секретов.

Что проверено на реальных сборках:

- `API_URL=http://localhost:3100` + `PUBLIC_PATH=/custom-preview/` — в бандле
  оказался только новый адрес API, все ассеты загрузились из `/custom-preview/`,
  вход и список студентов ходили на порт 3100;
- production-сборка с настройками по умолчанию открыта по адресу
  `http://localhost:9001/web-programming-workshop/` — все ассеты и все
  hash-маршруты отдают 200, ошибки в консоли и 404 отсутствуют.

## Модуль API и состояние без сервера

Запросы разделены по ответственности:

- `src/api/index.js` — один Axios-клиент (`baseURL: import.meta.env.API_URL`,
  `timeout: 5000`) и функция `apiErrorMessage()`;
- `src/api/students.js` — `getStudents`, `createStudent`, `patchStudent`,
  `deleteStudent`;
- `src/api/auth.js` — `findUser`.

Страницы, диалог и layout не импортируют Axios: они читают Pinia-store
`students`/`auth` и вызывают их actions. Store ловит сетевую ошибку, кладёт
текст в `error` и не роняет приложение. Если JSON Server недоступен,
`MainLayout` показывает баннер «Не удалось связаться с сервером. Проверьте API.»
с кнопкой «Обновить данные», список — состояние «Данные не загружены»,
а форма входа — сообщение об ошибке. Это проверено с отключённым API:
белого экрана и необработанных исключений нет.

## Hash-история и GitHub Pages

В `src/router/index.js` SPA использует `createWebHashHistory`. GitHub Pages —
статический хостинг без SPA fallback: прямой переход на `/students/2` вернул бы
404, потому что такого файла нет. Hash-адрес `/#/students/2` всегда запрашивает
только `index.html`, а маршрут после `#` разбирает Vue Router. Защита и возврат
на исходную ссылку после входа при этом работают как раньше — например,
`/#/students/2?tab=history` → вход → та же вкладка истории.

Для project site в подпапке `publicPath` равен `/web-programming-workshop/`;
поэтому скрипты, стили, шрифты и иконки получают правильный префикс, а не 404.
CSP в `index.html` разрешает подключение к любому HTTP(S)-API, чтобы адрес из
`API_URL` можно было заменить без правки разметки.

Публикация автоматизирована workflow
[`.github/workflows/deploy-session-11.yml`](../.github/workflows/deploy-session-11.yml):
при push в `main` (или запуске вручную) GitHub Actions ставит зависимости,
собирает `session 11` с `PUBLIC_PATH=/web-programming-workshop/` и выкладывает
`dist/spa` на GitHub Pages. Значение `API_URL` можно переопределить
переменной репозитория `API_URL` (Settings → Secrets and variables → Actions →
Variables); без неё используется `http://localhost:3000`.

Приложение опубликовано и доступно по адресу:
https://g0lubenk0.github.io/web-programming-workshop/

Публикация проверена: GitHub Actions успешно выполнил сборку и deploy, сайт и
его ассеты отдают 200 по HTTPS. В браузере без запущенного локального JSON
Server страница входа открывается, а после попытки входа показывает
«Не удалось связаться с сервером. Проверьте API.» — без белого экрана.

> **Важно для демонстрации.** JSON Server работает только на компьютере
> с `npm run api`. На GitHub Pages без публичного backend приложение
> открывается, показывает интерфейс и понятную ошибку загрузки, но CRUD
> недоступен. Для полноценного публичного CRUD нужно развернуть API отдельно
> и передать его URL в `API_URL` при сборке.

## Чек-лист готовности

| Пункт | Статус | Где посмотреть |
| --- | --- | --- |
| CRUD идёт через REST API, а не только память компонента | готово | `src/stores/students.js`, `src/api/students.js`; create/edit/delete/raise проверены на JSON Server |
| Загрузка и ошибки показаны пользователю | готово | спиннеры и `q-linear-progress`, баннер с повтором, сообщения в форме, уведомления |
| Валидация формы, включая зависимое правило | готово | `StudentDialog.vue`: причина при отчислении, дата окончания при отпуске |
| Вход и защита маршрутов, возврат на исходную ссылку | готово | `meta.requiresAuth`, `router.beforeEach`, `redirect` в `LoginPage.vue` |
| Адаптивность минимум для двух ширин | готово | три представления: `q-table` (md+), карточки (sm), `q-list` (xs); проверены 360–1440 px |
| Тёмная тема читаема на всех страницах | готово | `light`/`dark`/`auto` в `stores/ui.js`; проверены список, форма, карточка, вход, меню и уведомления |
| Production-сборка без ошибок и рабочая ссылка | готово | `npm run build` → `dist/spa`; workflow `deploy-session-11.yml`; сайт открыт по HTTPS |
| Структура: отдельный `src/api/`, Pinia для данных и авторизации, без запросов мимо store | готово | `src/api/index.js`, `students.js`, `auth.js`; `stores/students.js`, `stores/auth.js`, `stores/ui.js` |
| Презентация с архитектурой и ответом про недоступный сервер | готово | [docs/architecture.md](docs/architecture.md), [docs/defense-questions.md](docs/defense-questions.md) |

## Материалы для защиты

- [Архитектура проекта — мини-презентация на 5 слайдов](docs/architecture.md):
  компоненты → store → API, маршруты и доступ, интерфейс, сборка.
- [Три вопроса для защиты с заготовленными ответами](docs/defense-questions.md):
  зачем Pinia, что если JSON Server недоступен, зачем hash-история и как
  переключается API.

## Маршруты

- `/login` — вход.
- `/` — главная со статистикой.
- `/students` — адаптивный список и CRUD.
- `/students/:id` — карточка студента; `?tab=info|history`.
- `/about` — описание проекта, текущий `API_URL` и hash-маршрутизация.

## Скриншоты

Production-сборка под `/web-programming-workshop/`:

![Студенты — production-сборка](screenshots/students.png)

![Карточка студента](screenshots/student.png)

![Тёмная тема](screenshots/students-dark.png)

![Мобильный список](screenshots/students-mobile.png)

![О проекте и текущий API_URL](screenshots/about.png)

![Опубликованная страница входа без локального JSON Server](screenshots/published-offline.png)

# web-programming-workshop

Домашние работы по курсу веб-программирования: Vue 3 и Quasar.
Внутри одиннадцать занятий и итоговый проект. В каждой папке лежит свой
`README.md` с командами запуска и скриншотами.

| # | Работа | Папка |
| --- | --- | --- |
| 1 | Карточка студента и упражнения на `ref` | [session 1](<session 1/README.md>) |
| 2 | Student Management System на Vue | [session 2](<session 2/README.md>) |
| 3 | То же приложение из компонентов | [session 3](<session 3/README.md>) |
| 4 | Первый проект на Quasar | [session 4](<session 4/README.md>) |
| 5 | Таблицы, диалоги и уведомления | [session 5](<session 5/README.md>) |
| 6 | Vue Router | [session 6](<session 6/README.md>) |
| 7 | Pinia | [session 7](<session 7/README.md>) |
| 8 | REST API и JSON Server | [session 8](<session 8/README.md>) |
| 9 | Расширенные формы и защита страниц | [session 9](<session 9/README.md>) |
| 10 | Дизайн и адаптивность: три представления списка, тёмная тема, вкладки и stepper | [session 10](<session 10/README.md>) |
| 11 | Сборка, публикация на GitHub Pages и подготовка к защите | [session 11](<session 11/README.md>) |
| — | Итоговый проект «Библиотека книг» | [final project](<final project/README.md>) |

## Как запускать

Зайти в папку нужной работы, поставить зависимости и запустить dev-сервер:

```bash
npm install
npm run dev
```

Для домашек 8–11 и итогового проекта сначала нужен учебный API — в отдельном
терминале:

```bash
npm run api
```

Подробности, логин и пароль — в README конкретной папки.

## Ещё

- [docs/requirements](docs/requirements) — сами задания в `.docx`.
- [Домашка 11 на GitHub Pages](https://g0lubenk0.github.io/web-programming-workshop/) — опубликованный интерфейс Student Management System (без локального JSON Server показывает понятную ошибку загрузки).
- Автор: Артём Голубев, НИТУ МИСИС, 2 курс, программа «Веб-разработчик».
